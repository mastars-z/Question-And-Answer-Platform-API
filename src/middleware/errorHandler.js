export default function errorHandler(err, req, res, next){
    console.error(err)
    const status = err.status || err.statusCode || 500
    return res.status(status).json({
            success: false,
            message:
            statusCode === 500
                ? "Internal server error"
                : err.message,
        });
};