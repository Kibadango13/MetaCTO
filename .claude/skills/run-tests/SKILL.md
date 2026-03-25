---
name: run-tests
description: Run all project tests (backend + frontend) with coverage reports. Use after making code changes to verify nothing is broken.
user-invocable: true
---

# Run Tests

Run both backend and frontend test suites with coverage enforcement.

## Steps

### 1. Backend Tests (pytest)
```bash
cd /home/kibadango/Documentos/Personal/backend
source .venv/bin/activate
python -m pytest app/tests/ -v --cov=app --cov-report=term-missing --cov-fail-under=80
```

**Expected**: All tests pass, coverage >= 80%

### 2. Frontend Tests (Jest)
```bash
cd /home/kibadango/Documentos/Personal/frontend
npx jest --no-cache
```

**Expected**: All test suites pass

### 3. Frontend Type Check
```bash
cd /home/kibadango/Documentos/Personal/frontend
npx tsc --noEmit
```

**Expected**: No type errors

### 4. Frontend Build Verification
```bash
cd /home/kibadango/Documentos/Personal/frontend
npx next build
```

**Expected**: Build succeeds with no errors

## If Tests Fail
1. Read the error output carefully
2. Fix the failing test or the code it tests
3. Re-run only the failing test first: `pytest app/tests/test_file.py::TestClass::test_method -v`
4. Then run the full suite again to confirm nothing else broke
