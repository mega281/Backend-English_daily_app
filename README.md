# English Daily Backend API

Backend này xây dựng bằng Node.js + Express + MongoDB/Mongoose. Tất cả route được mount dưới prefix `/api` trong file `src/app.js`.

## 1. Cấu trúc tổng quan

```text
src/
  app.js            -> khởi tạo Express app
  server.js         -> khởi động server + connect MongoDB
  routes/           -> định nghĩa route
  controllers/      -> nhận request, gọi service
  services/         -> xử lý business logic
  models/           -> schema MongoDB
  middlewares/      -> verify token, upload, error handling
```

## 2. Base URL

```text
http://localhost:<PORT>/api
```

Mặc định `PORT` được lấy từ `process.env.PORT || 5000`.

---

## 3. Auth APIs

Nhóm route: `/api/auth`

### `POST /api/auth/login`
- Mục đích: đăng nhập bằng Google ID token.
- Header yêu cầu:
  - `Authorization: Bearer <google_id_token>`
- Response:
  - `accessToken`
  - `refreshToken`
  - `user`

### `GET /api/auth/me`
- Mục đích: lấy thông tin người dùng hiện tại.
- Yêu cầu:
  - Bearer access token trong header `Authorization`
- Middleware:
  - `verifyToken`

### `POST /api/auth/renew-access-token`
- Mục đích: làm mới access token bằng refresh token.
- Body:

```json
{
  "refreshToken": "<refresh_token>"
}
```

### `POST /api/auth/logout`
- Mục đích: logout và revoke refresh token hiện tại.
- Yêu cầu:
  - Bearer access token qua middleware `verifyToken`

---

## 4. Topic APIs

Nhóm route: `/api/topic`

### `GET /api/topic`
- Lấy danh sách tất cả topic.
- Response trả về list topic cùng `quantity` (số lượng vocabulary trong topic).

### `POST /api/topic`
- Tạo topic mới.
- Yêu cầu:
  - `Authorization: Bearer <access_token>`
- Body:

```json
{
  "title": "Travel"
}
```

### `PUT /api/topic/:title_slug`
- Cập nhật topic theo `title_slug`.
- Yêu cầu auth.
- Body:

```json
{
  "title": "Food"
}
```

### `DELETE /api/topic/:title_slug`
- Xóa topic theo `title_slug`.
- Yêu cầu auth.

### `GET /api/topic/:title_slug`
- Lấy topic theo slug và danh sách vocabulary thuộc topic đó.

### `GET /api/topic/:title_slug/:vocabularyId`
- Tìm một vocabulary cụ thể thuộc topic.

---

## 5. Vocabulary APIs

Nhóm route: `/api/vocabulary`

### `GET /api/vocabulary`
- Lấy danh sách tất cả vocabulary.
- Response trả về data dạng `Vocabulary[]`.

### `GET /api/vocabulary/:vocabularyId`
- Lấy vocabulary theo `_id`.

### `POST /api/vocabulary`
- Tạo mới 1 vocabulary.
- Yêu cầu auth.
- Body ví dụ:

```json
{
  "word": "beautiful",
  "meaning": "đẹp",
  "pronunciation": "/ˈbjuːtəfəl/",
  "audioUrl": "",
  "partOfSpeech": "adjective",
  "synonyms": ["pretty"],
  "wordForms": ["beauty"],
  "examples": ["a beautiful day"],
  "level": "A2",
  "groups": ["<topic_id>"]
}
```

### `POST /api/vocabulary/list`
- Tạo hàng loạt vocabulary.
- Yêu cầu auth.
- Body:

```json
[
  { "word": "apple", "meaning": "quả táo" },
  { "word": "book", "meaning": "cuốn sách" }
]
```

### `PUT /api/vocabulary/:vocabularyId`
- Cập nhật vocabulary theo `vocabularyId`.
- Yêu cầu auth.

### `DELETE /api/vocabulary/:vocabularyId`
- Xóa vocabulary theo id.
- Yêu cầu auth.

---

## 6. Grammar APIs

Nhóm route: `/api/grammar`

### `GET /api/grammar`
- Lấy danh sách grammar.

### `GET /api/grammar/:id`
- Lấy grammar theo id.

### `POST /api/grammar`
- Tạo grammar mới.
- Body ví dụ:

```json
{
  "title": "Present Simple",
  "level": "A1",
  "explanation": "Dùng để diễn tả thói quen",
  "structure": "S + V(s/es)",
  "examples": ["I eat rice every day"]
}
```

### `POST /api/grammar/list`
- Tạo hàng loạt grammar.

### `PUT /api/grammar/:id`
- Route đã có nhưng controller/service hiện chưa hoàn chỉnh.
- Hiện tại controller trả về response giả `update API test`.

### `DELETE /api/grammar/:id`
- Route đã có nhưng controller/service hiện chưa hoàn chỉnh.
- Hiện tại controller trả về response giả `delete API test`.

> Ghi chú: route grammar-update/delete đã được khai báo nhưng tầng controller/service chưa thực hiện logic xoá/cập nhật thật.

---

## 7. AI APIs

Nhóm route: `/api/ai`

### `POST /api/ai/grammar`
- Mục đích: kiểm tra ngữ pháp câu đầu vào bằng AI service.
- Body:

```json
{
  "expectedSentence": "I am going to the market"
}
```

- Response:

```json
{
  "success": true,
  "data": {
    "output": "..."
  }
}
```

### `POST /api/ai/pronunciation`
- Mục đích: chấm phát âm bằng file âm thanh upload và câu mẫu.
- Request type: `multipart/form-data`
- Form fields:
  - `audio`: file audio
  - `expectedSentence`: chuỗi câu mẫu
- Middleware:
  - `upload.single('audio')`

---

## 8. Response format chuẩn

Backend dùng chuẩn response helper:

```json
{
  "success": true,
  "data": { ... },
  "message": "..."
}
```

Khi có lỗi, middleware `error-handler` chuyển thành JSON theo format:

```json
{
  "success": false,
  "code": "ERROR_CODE",
  "message": "...",
  "source": "..."
}
```

---

## 9. Middleware / Security

- `verifyToken`: kiểm tra access JWT trong Bearer header.
- `upload.single('audio')`: middleware upload file cho pronunciation.
- `asyncHandler`: bọc controller để bắt lỗi trong async code.

---

## 10. Một số điểm cần lưu ý trong code hiện tại

1. `TopicController` và `VocabularyController` có logic CRUD thực tế.
2. `GrammarController` mới chỉ thực hiện `create`, `createMany`, `getAll`, `get`; `update`/`delete` đang là placeholder trả về message giả.
3. `GrammarService.getAll()` đang `Grammar.find().lean()` nhưng không `await`, nên có thể bị sai về kết quả thực thi nếu cần.
4. `VocabularyService.getAll()` và `TopicController.getAllTopics()` đang dùng populate + aggregation-style response.
5. `AI` service có route grammar và pronunciation nhưng phần AI provider cần cấu hình môi trường phù hợp để chạy thật.

---

## 11. Chạy backend

Từ thư mục backend:

```bash
npm install
npm run dev
```

Hoặc:

```bash
npm start
```

---

## 12. Tổng kết

Nhóm API hiện tại đã hoàn thiện và có đường dẫn rõ ràng:

- Auth
- Topic
- Vocabulary
- Grammar
- AI

Trong đó các nghiệp vụ Core đang hoạt động tốt nhất là:

- Auth login / token / renew / me
- Topic CRUD và topic-vocabulary mapping
- Vocabulary CRUD và bulk create
- Grammar read/create/bulk create
- AI grammar + pronunciation endpoint

Các route chưa hoàn chỉnh hoặc đang là stub cần bổ sung tiếp ở controller/service tương ứng.
