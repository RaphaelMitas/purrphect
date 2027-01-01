export function serialQueue() {
  let last: Promise<unknown> = Promise.resolve();
  return {
    run<T>(job: () => Promise<T>): Promise<T> {
      const result = last.then(job);
      last = result.catch(() => {});
      return result;
    },
    settled: async () => {
      await last;
    },
  };
}
