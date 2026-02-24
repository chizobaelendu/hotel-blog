function catchAsyncFunc(asyncFunc) {
    return function(req, res, next) {
        asyncFunc(req, res, next).catch( (error)=> {next(error);});
    }
}

module.exports = catchAsyncFunc;