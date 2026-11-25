// Shared Kernel - Base domain constructs and result monads
'use strict';

class Result {
    constructor(isSuccess, error, value) {
        this.isSuccess = isSuccess;
        this.isFailure = !isSuccess;
        this.error = error;
        this.value = value;
    }
    static ok(value) { return new Result(true, null, value); }
    static fail(error) { return new Result(false, error, null); }
}

module.exports = {
    Result
};
