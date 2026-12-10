class AppError extends Error {
    constructor(statusCode, code, message, source) {
        // statusCode: mã trạng thái HTTP (ví dụ: 400, 401, 404, 500)
        // code: mã lỗi tùy chỉnh để xác định loại lỗi (ví dụ: 'AUTH_LOGIN_TOKEN_REQUIRED')
        // message: thông điệp mô tả lỗi
        // source: nguồn của lỗi (ví dụ: tên controller hoặc hàm gây ra lỗi)
        // isOperational: đánh dấu lỗi là lỗi vận hành (operational error) hay không. Lỗi vận hành là những lỗi mà ứng dụng có thể dự đoán và xử lý, trong khi lỗi không vận hành thường là những lỗi không mong muốn hoặc không lường trước được.
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
        this.code = code;
        this.source = source;
        this.isOperational = true;
    }
}

module.exports = AppError;