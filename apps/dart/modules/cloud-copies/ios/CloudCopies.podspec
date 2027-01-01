Pod::Spec.new do |s|
  s.name           = 'CloudCopies'
  s.version        = '1.0.0'
  s.summary        = 'Keeps one copy per device in the private iCloud database'
  s.license        = 'MIT'
  s.author         = 'Purrphect'
  s.homepage       = 'https://dart.purrphect.com'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: 'https://github.com/RaphaelMitas/purrphect.git' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'CloudKit'

  s.source_files = '**/*.swift'
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
end
