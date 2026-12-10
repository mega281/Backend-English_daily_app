# ENGLISH DAILY — BACKEND RULES

## 1. Backend stack

Backend sử dụng:

- Node.js
- JavaScript thuần
- Express
- MongoDB
- Mongoose
- dotenv
- cors
- Zod
- nodemon cho development

KHÔNG sử dụng TypeScript.

KHÔNG thêm TypeScript vào backend nếu không có yêu cầu rõ ràng.

---

## 2. Backend architecture

Sử dụng architecture đơn giản, rõ ràng:

```text
backend/
└── src/
    ├── config/
    ├── models/
    ├── controllers/
    ├── services/
    ├── routes/
    ├── middleware/
    ├── validators/
    ├── utils/
    ├── app.js
    └── server.js
```

Quy tắc:

```text
Route
  ↓
Controller
  ↓
Service
  ↓
Model
  ↓
MongoDB
```

- Route chỉ định nghĩa endpoint và middleware.
- Controller xử lý HTTP request/response.
- Service chứa business logic.
- Model chỉ chịu trách nhiệm schema/database.
- Không đưa business logic phức tạp vào route.
- Không truy cập database trực tiếp từ route.
- Không đưa business logic vào Mongoose schema nếu logic đó thuộc service.

Không tạo layer mới nếu chưa thực sự cần thiết.

---

# 3. Database architecture

Database được chia thành 3 nhóm:

```text
CONTENT
├── Vocabulary
├── Grammar
├── Sentence
├── Listening
├── TTSVoice
└── Speaking

USER
└── User

PROGRESS
├── VocabularyProgress
├── GrammarProgress
├── SentenceProgress
├── ListeningProgress
└── SpeakingProgress
```

Content và user progress PHẢI được tách biệt.

Không lưu progress bên trong:

- Vocabulary
- Grammar
- Sentence
- Listening
- Speaking

Ví dụ KHÔNG được làm:

```js
{
  word: "improve",
  progress: {
    isLearned: true
  }
}
```

Progress phải thuộc về user.

---

# 4. Content ownership

Content collection chỉ chứa thông tin phục vụ việc học.

### Vocabulary

Vocabulary chứa nội dung như:

- word
- pronunciation
- meaning
- example
- synonyms
- wordForms
- groups/categories
- các thông tin học tập khác đã được chốt.

Không chứa:

- userId
- isLearned
- learnedAt
- progress
- score của user.

Một Vocabulary có thể thuộc nhiều nhóm vocabulary.

Một vocabulary chỉ có một ID duy nhất.

---

### Grammar

Grammar chỉ chứa nội dung grammar.

Không chứa user progress.

---

### Sentence

Sentence có thể tham chiếu:

```text
vocabularyIds[]
grammarIds[]
```

Không duplicate nội dung Vocabulary hoặc Grammar vào Sentence nếu chỉ cần reference.

---

### Listening

Listening chỉ chứa content của bài listening:

```text
script
questions
options
answer
audioUrl
...
```

Không chứa user progress.

---

### Speaking

Speaking chỉ chứa nội dung bài speaking:

```text
title
prompt
hint
vocabularyHint
```

Không lưu recording của user trong Speaking content.

---

### TTSVoice

TTSVoice lưu thông tin voice dùng cho TTS.

Frontend Expo Speech có thể sử dụng identifier tương ứng.

Không hard-code thông tin voice ở nhiều nơi.

---

# 5. Progress architecture

Progress thuộc về USER.

Không lưu progress trong content.

Các collection:

```text
VocabularyProgress
GrammarProgress
SentenceProgress
ListeningProgress
SpeakingProgress
```

Mỗi progress document phải xác định user bằng:

```js
userId
```

---

## 5.1 VocabularyProgress

Concept:

```text
userId
isLearned: [vocabularyId]
```

Khi user đánh dấu một vocabulary đã học:

```text
vocabularyId → thêm vào isLearned[]
```

Không thêm duplicate ID.

---

## 5.2 GrammarProgress

Tương tự VocabularyProgress:

```text
userId
isLearned: [grammarId]
```

---

## 5.3 SentenceProgress

```text
userId
isLearned: [sentenceId]
```

---

## 5.4 ListeningProgress

ListeningProgress lưu kết quả của user đối với một Listening.

Concept:

```text
userId
listeningId
score
results[]
```

`results[]` chứa kết quả từng câu.

Không duplicate:

- question text
- options
- script
- audio
- listening content.

---

### Listening answer

Listening content:

```text
question
├── options[]
└── answer: string
```

ListeningProgress:

```text
results[]
└── answer: string
```

KHÔNG sử dụng index của option để lưu answer trong progress.

Ví dụ:

```js
answer: "Go swimming"
```

thay vì:

```js
answer: 2
```

Lý do:

Thứ tự options có thể thay đổi.

Nếu answer lưu index:

```text
0 → A
1 → B
2 → C
3 → D
```

sau khi options bị reorder thì dữ liệu progress cũ có thể trỏ sang đáp án khác.

Do đó progress phải lưu chính text answer mà user đã chọn.

---

# 6. SpeakingProgress

Không lưu recording.

SpeakingProgress chỉ lưu điểm.

Các thành phần điểm đã chốt:

```text
average
pronunciation
grammar
fluency
vocabulary
```

Không lưu:

```text
recording
recordingUri
audio file
```

trong SpeakingProgress.

Nếu sau này cần lưu audio recording, đó sẽ là một architecture decision riêng.

---

# 7. User

Chỉ có một phương thức đăng nhập:

```text
Google
```

Không implement:

- email/password
- username/password
- Facebook login
- Apple login
- anonymous account

trừ khi có yêu cầu mới.

User content cơ bản:

```text
name
email
avatar
googleId
```

`googleId` dùng làm định danh ổn định từ Google.

Không sử dụng email làm primary identity nếu Google ID có sẵn.

---

# 8. Authentication

Google là authentication provider duy nhất.

Frontend sẽ gửi Google authentication credential/token lên backend.

Backend phải:

1. Nhận credential/token.
2. Verify token.
3. Lấy Google identity.
4. Tìm user theo Google ID.
5. Nếu chưa tồn tại → tạo User.
6. Nếu đã tồn tại → cập nhật thông tin cần thiết.
7. Tạo authentication session/token cho app nếu architecture đã chốt.
8. Trả user information cần thiết về frontend.

KHÔNG tin tưởng trực tiếp:

```text
name
email
avatar
googleId
```

do frontend tự gửi mà không verify Google credential.

---

# 9. Token security

KHÔNG lưu access token của Google một cách tùy tiện trong User document.

Phân biệt:

```text
Google credential/token
        ↓
authentication
        ↓
application session/token
```

Chỉ lưu token vào database nếu có yêu cầu nghiệp vụ rõ ràng.

Không commit:

```text
.env
API keys
Google secrets
JWT secrets
private keys
credentials
```

Các secret phải nằm trong `.env`.

`.env.example` chỉ chứa tên biến, không chứa secret thật.

---

# 10. Environment variables

Sử dụng:

```env
PORT=
MONGODB_URI=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
JWT_SECRET=
```

Chỉ thêm biến khi thực sự cần.

Không hard-code:

- MongoDB URI
- JWT secret
- Google secret
- API key
- production credentials.

---

# 11. Mongoose rules

Mỗi model phải:

- sử dụng Mongoose Schema.
- có type rõ ràng.
- khai báo `required` khi field bắt buộc.
- sử dụng `ref` khi reference sang collection khác.
- sử dụng `unique` khi field cần unique.
- không duplicate data không cần thiết.

Ví dụ:

```js
userId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: true
}
```

Không lưu ObjectId dưới dạng random string nếu field đó thực sự là MongoDB reference.

---

# 12. Data integrity

Các reference phải hợp lệ.

Ví dụ:

```text
Sentence
 ├── vocabularyIds[]
 └── grammarIds[]
```

Các ID phải tham chiếu tới document tồn tại.

Không tạo dangling references.

Khi xóa content, phải cân nhắc progress/reference liên quan trước khi thực hiện.

KHÔNG tự ý cascade delete nếu chưa có architecture decision.

---

# 13. Validation

Request từ frontend phải được validate.

Sử dụng Zod hoặc validation phù hợp.

Không tin tưởng:

```text
req.body
req.params
req.query
```

một cách trực tiếp.

Validate:

- required fields
- string/number/boolean
- ObjectId
- array
- enum
- giới hạn độ dài nếu cần.

---

# 14. API response format

API nên sử dụng format nhất quán.

Success:

```js
{
  success: true,
  data: ...
}
```

Error:

```js
{
  success: false,
  message: "..."
}
```

Không trả stack trace hoặc thông tin database cho production client.

---

# 15. Error handling

Không sử dụng:

```js
catch (error) {}
```

Không nuốt lỗi.

Error phải được:

- log phù hợp ở server.
- chuyển qua error middleware.
- trả response có message phù hợp.

Không expose:

- database credentials
- stack trace
- secret
- internal implementation details

cho frontend trong production.

---

# 16. HTTP status codes

Sử dụng status code phù hợp:

```text
200 → success
201 → created
400 → bad request
401 → unauthenticated
403 → forbidden
404 → not found
409 → conflict
422 → validation error
500 → server error
```

Không trả `200` cho mọi trường hợp.

---

# 17. Authentication middleware

Các API yêu cầu user đăng nhập phải có authentication middleware.

Concept:

```text
Request
  ↓
Auth middleware
  ↓
Verify application token
  ↓
Identify user
  ↓
Controller
```

Không lấy `userId` từ body để quyết định user hiện tại nếu authentication token đã xác định user.

Ví dụ KHÔNG nên:

```js
POST /progress
body: {
  userId: "..."
}
```

rồi tin tưởng `userId`.

Nên lấy user từ authenticated request:

```js
req.user.id
```

---

# 18. Progress authorization

User chỉ được đọc/sửa progress của chính mình.

Không cho phép:

```text
User A → request progress của User B
```

Progress API phải xác định user từ authentication.

---

# 19. Controllers

Controller không chứa business logic phức tạp.

Không viết toàn bộ logic database trong controller.

Ví dụ không nên:

```js
router.post('/progress', async (req, res) => {
  // 100 dòng business logic
});
```

Nên:

```text
route
 ↓
controller
 ↓
service
 ↓
model
```

---

# 20. Services

Business logic đặt trong service.

Ví dụ:

```text
vocabularyProgress.service.js
grammarProgress.service.js
sentenceProgress.service.js
listeningProgress.service.js
speakingProgress.service.js
```

Service chịu trách nhiệm:

- mark learned
- calculate/update score
- kiểm tra duplicate
- kiểm tra content tồn tại
- xử lý business rules.

---

# 21. Content APIs

Content API chỉ trả content cần thiết.

Ví dụ:

```text
GET /api/vocabulary
GET /api/vocabulary/:id

GET /api/grammar
GET /api/grammar/:id

GET /api/sentences
GET /api/sentences/:id

GET /api/listening
GET /api/listening/:id

GET /api/speaking
GET /api/speaking/:id
```

Không nhúng user progress trực tiếp vào database content.

Nếu frontend cần progress, API có thể kết hợp dữ liệu ở tầng service/controller.

---

# 22. Progress APIs

Thiết kế API theo resource.

Ví dụ:

```text
GET  /api/progress
GET  /api/progress/vocabulary
POST /api/progress/vocabulary/:id/learned

GET  /api/progress/grammar
POST /api/progress/grammar/:id/learned

GET  /api/progress/sentence
POST /api/progress/sentence/:id/learned

GET  /api/progress/listening
POST /api/progress/listening/:id

GET  /api/progress/speaking
POST /api/progress/speaking/:id
```

Không tạo API dư thừa nếu một endpoint có thể xử lý rõ ràng nhiều trường hợp.

---

# 23. Content vs Progress

Luôn giữ nguyên nguyên tắc:

```text
CONTENT
"What should the user learn?"

PROGRESS
"What has this user learned/done?"
```

Content là dữ liệu dùng chung.

Progress là dữ liệu riêng của user.

Không trộn hai loại dữ liệu.

---

# 24. Seed data

Frontend hiện đã có content data.

Khi tạo database:

```text
frontend data
      ↓
seed script
      ↓
MongoDB
```

Seed script phải tránh tạo duplicate content nếu chạy nhiều lần.

Không copy thủ công từng document nếu có thể xây dựng seed script tự động.

---

# 25. IDs

MongoDB sử dụng `_id` làm identifier.

Frontend/backend phải sử dụng ID của content để reference.

Không dùng:

- word làm ID của Vocabulary.
- title làm ID.
- array index làm ID.

Ví dụ đúng:

```text
Vocabulary._id
      ↓
VocabularyProgress.isLearned[]
```

---

# 26. Không dùng array index làm identity

Array index chỉ dùng để xác định vị trí trong UI.

Không sử dụng index làm permanent identifier cho:

- Vocabulary
- Grammar
- Sentence
- Listening
- Speaking
- Progress.

---

# 27. Listening options

Không thay đổi thứ tự hoặc nội dung `options` một cách tùy tiện sau khi đã có user progress.

Progress lưu answer bằng string để giảm phụ thuộc vào option index.

Nếu cần thay đổi question/options đáng kể, phải cân nhắc versioning/content migration.

---

# 28. Frontend compatibility

Backend phải tương thích với frontend architecture hiện tại.

Không tự ý yêu cầu frontend:

- đổi data model
- đổi navigation
- đổi UI
- đổi content structure

chỉ để backend dễ implement hơn.

Nếu backend phát hiện conflict với frontend architecture đã chốt:

1. Ghi rõ conflict.
2. Giải thích nguyên nhân.
3. Đề xuất phương án.
4. Chờ approval trước khi thay đổi architecture.

---

# 29. Không over-engineering

Dự án hiện tại đang ở giai đoạn xây dựng MVP.

Không tự ý thêm:

- Redis
- Kafka
- GraphQL
- Docker
- microservices
- repository pattern phức tạp
- event-driven architecture
- CQRS

nếu chưa có nhu cầu thực tế.

Ưu tiên:

```text
Simple
Readable
Maintainable
Secure
Easy to extend
```

---

# 30. Không phá vỡ architecture đã chốt

Trước khi tạo model/API mới, phải kiểm tra:

- `.clinerules`
- các model đã có
- frontend data
- architecture đã thống nhất
- các progress model.

Không tự ý thay đổi quyết định kiến trúc trước đó.

Nếu phát hiện conflict, phải báo cáo trước.

---

# 31. Development workflow

Mỗi task backend phải thực hiện theo thứ tự:

```text
1. Inspect existing code
2. Understand current architecture
3. Identify dependencies
4. Create implementation plan
5. Identify conflicts
6. Ask for approval if architecture changes
7. Implement
8. Run tests/checks
9. Report changes
```

Không sửa code ngay khi chưa hiểu dependency liên quan.

---

# 32. Testing

Sau mỗi module quan trọng phải kiểm tra:

```text
npm run dev
```

và test API.

Các flow quan trọng phải test:

- database connection
- User creation/login
- authentication
- authorization
- content retrieval
- vocabulary progress
- grammar progress
- sentence progress
- listening progress
- speaking progress.

---

# 33. Không làm frontend trong backend task

Khi task đang yêu cầu backend:

- Không sửa frontend nếu không cần thiết.
- Không thay đổi React Native architecture.
- Không sửa UI để workaround backend.
- Nếu frontend cần thay đổi để tích hợp API, phải báo rõ trước.

---

# 34. Rule ưu tiên

Khi có conflict giữa:

1. Security
2. Database integrity
3. Architecture đã chốt
4. Existing project rules
5. Feature requirement
6. Convenience

Ưu tiên theo thứ tự trên.

Không chọn phương án "dễ code hơn" nếu nó phá vỡ architecture hoặc security.

---

# 35. Quy tắc quan trọng nhất

Trước mỗi thay đổi lớn, Cline phải trả lời:

```text
- Tôi đang thay đổi cái gì?
- Vì sao cần thay đổi?
- Nó ảnh hưởng model/API/frontend nào?
- Có phá architecture đã chốt không?
- Có cách đơn giản hơn không?
```

Nếu thay đổi architecture/database schema đã chốt:

**PHẢI dừng và yêu cầu user approval trước khi implement.**