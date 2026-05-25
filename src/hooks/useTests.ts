import { useEffect, useState } from "react";

import { tests as mockTests } from "../data/tests";

import type { Test } from "../types/Test";

function useTests() {
  const [tests, setTests] = useState<Test[]>([]);

  useEffect(() => {
    setTests(mockTests);
  }, []);

  return {
    tests,
  };
}

export default useTests;