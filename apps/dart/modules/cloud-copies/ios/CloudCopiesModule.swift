import CloudKit
import ExpoModulesCore
import UIKit

private let zoneID = CKRecordZone.ID(zoneName: "Copies")

struct ListedCopy: Record {
  @Field var id: String = ""
  @Field var tag: String = ""
  @Field var format: Int = 0
  @Field var bytes: Int = 0

  init() {}

  init(_ record: CKRecord) {
    id = record.recordID.recordName
    tag = record.recordChangeTag ?? ""
    format = record["format"] ?? 0
    bytes = record["bytes"] ?? 0
  }
}

public final class CloudCopiesModule: Module {
  public func definition() -> ModuleDefinition {
    Name("CloudCopies")

    AsyncFunction("account") { () async throws -> String? in
      try await withJSErrors {
        switch try await CKContainer.default().accountStatus() {
        case .available:
          return try await CKContainer.default().userRecordID().recordName
        case .noAccount, .restricted:
          return nil
        default:
          throw CKError(.accountTemporarilyUnavailable)
        }
      }
    }

    AsyncFunction("list") { () async throws -> [ListedCopy] in
      try await withJSErrors {
        do {
          return try await inPrivateDatabase(listCopies)
        } catch let error as CKError where error.meansCopyIsGone {
          return []
        }
      }
    }

    AsyncFunction("read") { (id: String) async throws -> String in
      try await withJSErrors {
        let record = try await inPrivateDatabase { try await $0.record(for: recordID(id)) }
        guard let file = (record["data"] as? CKAsset)?.fileURL else { throw CKError(.assetNotAvailable) }
        let packed = try NSData(contentsOf: file)
        return String(decoding: try packed.decompressed(using: .zlib) as Data, as: UTF8.self)
      }
    }

    AsyncFunction("createZone") { () async throws in
      try await withJSErrors {
        let results = try await inPrivateDatabase {
          try await $0.modifyRecordZones(saving: [CKRecordZone(zoneID: zoneID)], deleting: [])
        }
        for result in results.saveResults.values { _ = try result.get() }
      }
    }

    AsyncFunction("write") { (id: String, format: Int, text: String) async throws -> ListedCopy in
      try await withJSErrors {
        let packed = try NSData(data: Data(text.utf8)).compressed(using: .zlib)
        let file = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try packed.write(to: file)
        defer { try? FileManager.default.removeItem(at: file) }

        let record = CKRecord(recordType: "Copy", recordID: recordID(id))
        record["data"] = CKAsset(fileURL: file)
        record["format"] = format
        record["bytes"] = packed.length
        let results = try await inPrivateDatabase {
          try await $0.modifyRecords(saving: [record], deleting: [], savePolicy: .allKeys)
        }
        guard let saved = results.saveResults[record.recordID] else { throw CKError(.internalError) }
        return ListedCopy(try saved.get())
      }
    }

    AsyncFunction("deleteAll") { () async throws in
      try await withJSErrors {
        do {
          _ = try await inPrivateDatabase { try await $0.deleteRecordZone(withID: zoneID) }
        } catch let error as CKError where error.meansCopyIsGone {
          return
        }
      }
    }

    AsyncFunction("beginBackgroundWork") { () async -> Int in
      await beginBackgroundWork()
    }

    AsyncFunction("endBackgroundWork") { (id: Int) async in
      await UIApplication.shared.endBackgroundTask(UIBackgroundTaskIdentifier(rawValue: id))
    }
  }
}

private func recordID(_ id: String) -> CKRecord.ID {
  CKRecord.ID(recordName: id, zoneID: zoneID)
}

private func inPrivateDatabase<T>(_ work: @Sendable (CKDatabase) async throws -> T) async throws -> T {
  let configuration = CKOperation.Configuration()
  configuration.qualityOfService = .userInitiated
  configuration.timeoutIntervalForRequest = 15
  configuration.timeoutIntervalForResource = 120
  return try await CKContainer.default().privateCloudDatabase.configuredWith(configuration: configuration, body: work)
}

@Sendable private func listCopies(in database: CKDatabase) async throws -> [ListedCopy] {
  var copies: [ListedCopy] = []
  var token: CKServerChangeToken?
  var more = true
  while more {
    let page = try await database.recordZoneChanges(
      inZoneWith: zoneID, since: token, desiredKeys: ["format", "bytes"])
    copies += try page.modificationResultsByID.values.map { ListedCopy(try $0.get().record) }
    token = page.changeToken
    more = page.moreComing
  }
  return copies
}

@MainActor private func beginBackgroundWork() -> Int {
  var task = UIBackgroundTaskIdentifier.invalid
  task = UIApplication.shared.beginBackgroundTask {
    UIApplication.shared.endBackgroundTask(task)
  }
  return task.rawValue
}

private func withJSErrors<T>(_ work: () async throws -> T) async throws -> T {
  do {
    return try await work()
  } catch let error as CKError {
    throw Exception(name: "CloudError", description: error.localizedDescription, code: error.jsCode)
  }
}

extension CKError {
  fileprivate var meansCopyIsGone: Bool {
    switch code {
    case .zoneNotFound, .userDeletedZone: return true
    case .partialFailure: return firstPartialError?.meansCopyIsGone ?? false
    default: return false
    }
  }

  fileprivate var jsCode: String {
    if meansCopyIsGone { return "CLOUD_GONE" }
    switch code {
    case .quotaExceeded: return "CLOUD_FULL"
    case .notAuthenticated: return "CLOUD_SIGNED_OUT"
    case .partialFailure: return firstPartialError?.jsCode ?? "CLOUD_UNREACHABLE"
    default: return "CLOUD_UNREACHABLE"
    }
  }

  private var firstPartialError: CKError? {
    partialErrorsByItemID?.values.lazy.compactMap { $0 as? CKError }.first { $0.code != .batchRequestFailed }
  }
}
