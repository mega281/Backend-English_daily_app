const requiredAuthEnvironment = [
    'GOOGLE_CLIENT_ID',
    'JWT_SECRET_ACCESS',
    'JWT_SECRET_REFRESH',
    'JWT_HASH_SECRET_REFRESH',
];

// giải thích hàm validateAuthEnvironment: Hàm này kiểm tra xem các biến môi trường cần thiết cho xác thực (authentication) có được định nghĩa hay không. Nếu bất kỳ biến nào trong danh sách requiredAuthEnvironment không được định nghĩa, hàm sẽ ném ra một lỗi với thông báo liệt kê các biến môi trường bị thiếu.
// GOOGLE_CLIENT_ID: ID của ứng dụng Google để xác thực người dùng
// JWT_SECRET_ACCESS: Khóa bí mật để ký token truy cập
// JWT_SECRET_REFRESH: Khóa bí mật để ký token làm mới
function validateAuthEnvironment() {
    const missingVariables = requiredAuthEnvironment.filter(
        (name) => !process.env[name]
    );

    if (missingVariables.length > 0) {
        throw new Error(
            `Missing authentication environment variables: ${missingVariables.join(', ')}`
        );
    }
}

module.exports = {
    validateAuthEnvironment,
};