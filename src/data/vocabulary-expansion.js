const levels = ['A1', 'A2', 'B1', 'B2'];

const themes = [
  {
    id: 'daily-life',
    title: 'daily life',
    relatedTopic: 'family',
    words: `
appointment|cuộc hẹn
household chore|việc nhà
laundry basket|giỏ đựng quần áo
washing machine|máy giặt
drying rack|giá phơi đồ
ironing board|bàn là
grocery list|danh sách đi chợ
meal plan|kế hoạch bữa ăn
morning routine|thói quen buổi sáng
evening routine|thói quen buổi tối
bedtime|giờ đi ngủ
alarm clock|đồng hồ báo thức
bedside table|bàn cạnh giường
duvet|chăn bông
pillowcase|vỏ gối
wardrobe|tủ quần áo
hallway|hành lang
doorstep|bậc cửa
light switch|công tắc đèn
power socket|ổ cắm điện
kitchen sink|bồn rửa bát
rubbish bin|thùng rác
recycling bin|thùng tái chế
vacuum cleaner|máy hút bụi
dustpan|ki hốt rác
mop|cây lau nhà
broom|chổi
dish soap|nước rửa bát
sponge|miếng bọt biển
laundry detergent|nước giặt
cleaning cloth|khăn lau
storage box|hộp đựng đồ
key ring|móc chìa khóa
wallet|ví tiền
house key|chìa khóa nhà
spare key|chìa khóa dự phòng
parcel delivery|việc giao bưu kiện
doorbell|chuông cửa
rent payment|tiền thuê nhà
utility bill|hóa đơn tiện ích
water bill|hóa đơn tiền nước
electricity bill|hóa đơn tiền điện
monthly budget|ngân sách hằng tháng
calendar reminder|lời nhắc lịch
to-do list|danh sách việc cần làm
shopping bag|túi mua sắm
packed lunch|bữa trưa mang theo
houseplant|cây trồng trong nhà
balcony|ban công
neighborhood|khu dân cư
`.trim(),
  },
  {
    id: 'food-drinks',
    title: 'food and drinks',
    relatedTopic: 'shopping',
    words: `
ingredient|nguyên liệu
recipe|công thức nấu ăn
portion|khẩu phần
serving|suất ăn
side dish|món ăn kèm
main course|món chính
dessert|món tráng miệng
appetizer|món khai vị
seasoning|gia vị nêm
herb|rau thơm
spice|gia vị khô
olive oil|dầu ô liu
vinegar|giấm
whole grain|ngũ cốc nguyên hạt
dietary fiber|chất xơ
protein source|nguồn cung cấp protein
food label|nhãn thực phẩm
expiration date|hạn sử dụng
food allergy|dị ứng thực phẩm
nutritional value|giá trị dinh dưỡng
calorie intake|lượng calo nạp vào
balanced meal|bữa ăn cân bằng
drinking water|nước uống
sparkling water|nước có ga
herbal tea|trà thảo mộc
iced coffee|cà phê đá
fruit juice|nước ép trái cây
smoothie|sinh tố
soft drink|nước ngọt
hot chocolate|sô cô la nóng
tap water|nước máy
food container|hộp đựng thức ăn
measuring cup|cốc đong
frying pan|chảo rán
saucepan|nồi nhỏ
chopping board|thớt
oven mitt|găng tay lò nướng
baking tray|khay nướng
mixing bowl|bát trộn
serving spoon|thìa lớn
table setting|cách bày bàn ăn
food waste|thực phẩm bị lãng phí
leftovers|thức ăn thừa
takeaway order|đơn đồ ăn mang về
daily special|món đặc biệt trong ngày
taste preference|sở thích về vị
food stall|quầy bán đồ ăn
street food|đồ ăn đường phố
home-cooked meal|bữa ăn tự nấu
meal preparation|việc chuẩn bị bữa ăn
`.trim(),
  },
  {
    id: 'travel',
    title: 'travel',
    relatedTopic: 'nature',
    words: `
travel itinerary|lịch trình chuyến đi
departure gate|cổng khởi hành
arrival hall|sảnh đến
boarding pass|thẻ lên máy bay
carry-on bag|hành lý xách tay
checked luggage|hành lý ký gửi
luggage tag|thẻ hành lý
security check|kiểm tra an ninh
customs declaration|tờ khai hải quan
travel insurance|bảo hiểm du lịch
travel adapter|đầu chuyển đổi du lịch
currency exchange|đổi ngoại tệ
exchange rate|tỷ giá hối đoái
tour guide|hướng dẫn viên du lịch
guided tour|chuyến tham quan có hướng dẫn
city break|chuyến nghỉ ngắn ở thành phố
day trip|chuyến đi trong ngày
return journey|hành trình khứ hồi
one-way fare|giá vé một chiều
platform number|số sân ga
train carriage|toa tàu
bus stop|trạm xe buýt
coach station|bến xe khách
car rental|dịch vụ thuê xe
driving route|tuyến đường lái xe
road sign|biển báo giao thông
traffic jam|tắc đường
rest stop|điểm dừng nghỉ
scenic route|tuyến đường có phong cảnh đẹp
mountain trail|đường mòn trên núi
coastal path|đường ven biển
camping site|địa điểm cắm trại
tent peg|cọc lều
sleeping bag|túi ngủ
travel companion|bạn đồng hành
local custom|phong tục địa phương
tourist attraction|điểm thu hút khách du lịch
visitor center|trung tâm hỗ trợ du khách
travel brochure|tờ giới thiệu du lịch
photo opportunity|cơ hội chụp ảnh
booking reference|mã đặt chỗ
check-in desk|quầy làm thủ tục
departure time|giờ khởi hành
arrival time|giờ đến
travel delay|sự chậm trễ chuyến đi
missed connection|lỡ chuyến nối
travel budget|ngân sách chuyến đi
souvenir shop|cửa hàng quà lưu niệm
overnight stay|lần lưu trú qua đêm
travel document pouch|túi đựng giấy tờ du lịch
`.trim(),
  },
  {
    id: 'work',
    title: 'work',
    relatedTopic: 'travel',
    words: `
job opening|vị trí tuyển dụng
job applicant|ứng viên xin việc
cover letter|thư xin việc
job interview|buổi phỏng vấn xin việc
employment contract|hợp đồng lao động
working hours|giờ làm việc
flexible schedule|lịch làm việc linh hoạt
annual leave|nghỉ phép năm
sick leave|nghỉ ốm
pay slip|phiếu lương
salary increase|tăng lương
performance review|đánh giá hiệu suất
career path|lộ trình nghề nghiệp
work experience|kinh nghiệm làm việc
professional skill|kỹ năng chuyên môn
team leader|trưởng nhóm
department meeting|cuộc họp phòng ban
meeting agenda|chương trình họp
meeting minutes|biên bản cuộc họp
project deadline|hạn chót dự án
work assignment|nhiệm vụ công việc
progress report|báo cáo tiến độ
business proposal|đề xuất kinh doanh
client request|yêu cầu của khách hàng
customer feedback|phản hồi của khách hàng
sales target|chỉ tiêu doanh số
office supplies|đồ dùng văn phòng
printer paper|giấy in
desk chair|ghế làm việc
workstation|trạm làm việc
shared office|văn phòng dùng chung
remote work|làm việc từ xa
home office|văn phòng tại nhà
staff training|đào tạo nhân viên
workplace safety|an toàn nơi làm việc
company policy|chính sách công ty
business expense|chi phí công tác
expense claim|đề nghị hoàn chi phí
business trip|chuyến công tác
client meeting|cuộc gặp khách hàng
work permit|giấy phép lao động
career change|thay đổi nghề nghiệp
professional network|mạng lưới nghề nghiệp
workload balance|cân bằng khối lượng công việc
team collaboration|sự hợp tác nhóm
office reception|quầy lễ tân văn phòng
staff directory|danh bạ nhân viên
company headquarters|trụ sở công ty
workplace culture|văn hóa nơi làm việc
workplace policy|quy định nơi làm việc
`.trim(),
  },
  {
    id: 'education',
    title: 'education',
    relatedTopic: 'technology',
    words: `
school term|học kỳ
class timetable|thời khóa biểu
class register|sổ điểm danh
lesson plan|kế hoạch bài học
course syllabus|đề cương khóa học
study group|nhóm học tập
study partner|bạn học cùng
revision session|buổi ôn tập
practice test|bài kiểm tra thử
written exam|bài thi viết
oral exam|bài thi vấn đáp
exam question|câu hỏi thi
answer sheet|phiếu trả lời
marking scheme|thang điểm
final grade|điểm tổng kết
report card|học bạ
school certificate|chứng chỉ học tập
academic year|năm học
school assembly|buổi chào cờ
class discussion|thảo luận trên lớp
group project|dự án nhóm
research project|dự án nghiên cứu
research question|câu hỏi nghiên cứu
library card|thẻ thư viện
reference book|sách tham khảo
reading list|danh sách bài đọc
lecture hall|giảng đường
classroom board|bảng lớp học
school uniform|đồng phục học sinh
school counselor|cố vấn học đường
student union|hội sinh viên
exchange student|sinh viên trao đổi
scholarship application|đơn xin học bổng
tuition fee|học phí
student loan|khoản vay sinh viên
distance learning|học từ xa
online classroom|lớp học trực tuyến
learning objective|mục tiêu học tập
language course|khóa học ngôn ngữ
class participation|sự tham gia trong lớp
academic subject|môn học
school timetable|thời khóa biểu nhà trường
graduation ceremony|lễ tốt nghiệp
degree program|chương trình cấp bằng
learning resource|tài liệu học tập
course registration|đăng ký khóa học
student progress|tiến độ học tập
class assignment|bài tập trên lớp
teacher feedback|nhận xét của giáo viên
study break|giờ nghỉ học
`.trim(),
  },
  {
    id: 'family',
    title: 'family',
    relatedTopic: 'emotions',
    words: `
family gathering|buổi sum họp gia đình
family tradition|truyền thống gia đình
family photograph|ảnh gia đình
family history|lịch sử gia đình
family celebration|buổi lễ gia đình
family reunion|buổi đoàn tụ gia đình
close relative|họ hàng gần
distant relative|họ hàng xa
older sibling|anh chị lớn
younger sibling|em nhỏ
only child|con một
stepfather|cha dượng
stepmother|mẹ kế
stepsister|chị em gái kế
stepbrother|anh em trai kế
grandparent|ông bà
grandchild|cháu
niece|cháu gái
nephew|cháu trai
cousin|anh chị em họ
in-law|người thân bên vợ hoặc chồng
family member|thành viên gia đình
family home|nhà của gia đình
shared bedroom|phòng ngủ chung
family meal|bữa ăn gia đình
parental support|sự hỗ trợ của cha mẹ
childcare arrangement|sắp xếp việc chăm sóc trẻ
childhood memory|ký ức tuổi thơ
family responsibility|trách nhiệm gia đình
household decision|quyết định trong gia đình
family budget|ngân sách gia đình
birth certificate|giấy khai sinh
family birthday|sinh nhật người thân
wedding anniversary|ngày kỷ niệm cưới
family visit|chuyến thăm gia đình
holiday gathering|buổi gặp mặt dịp lễ
family recipe|công thức nấu ăn gia đình
family story|câu chuyện gia đình
personal keepsake|vật kỷ niệm cá nhân
family photograph album|album ảnh gia đình
caregiver|người chăm sóc
elder care|việc chăm sóc người cao tuổi
family support network|mạng lưới hỗ trợ gia đình
family disagreement|bất đồng trong gia đình
household member|thành viên trong nhà
family connection|mối liên kết gia đình
family contact|liên lạc với gia đình
family advice|lời khuyên của gia đình
family celebration meal|bữa ăn mừng của gia đình
family event|sự kiện gia đình
`.trim(),
  },
  {
    id: 'health',
    title: 'health',
    relatedTopic: 'food-drinks',
    words: `
medical appointment|lịch hẹn khám bệnh
health checkup|khám sức khỏe
medical history|tiền sử bệnh
health insurance|bảo hiểm y tế
healthcare provider|nhà cung cấp dịch vụ y tế
family doctor|bác sĩ gia đình
emergency room|phòng cấp cứu
first aid kit|hộp sơ cứu
prescription medicine|thuốc kê đơn
medicine cabinet|tủ thuốc
dosage instruction|hướng dẫn liều dùng
side effect|tác dụng phụ
pain relief|giảm đau
medical treatment|điều trị y tế
recovery period|thời gian hồi phục
follow-up visit|lịch tái khám
body temperature|thân nhiệt
blood pressure|huyết áp
heart rate|nhịp tim
medical test|xét nghiệm y tế
test result|kết quả xét nghiệm
health condition|tình trạng sức khỏe
chronic illness|bệnh mãn tính
allergy symptom|triệu chứng dị ứng
skin rash|phát ban
headache relief|cách giảm đau đầu
muscle strain|căng cơ
joint pain|đau khớp
back pain|đau lưng
sleep quality|chất lượng giấc ngủ
sleep schedule|lịch ngủ
stress management|quản lý căng thẳng
mental wellbeing|sức khỏe tinh thần
physical activity|hoạt động thể chất
exercise routine|thói quen tập thể dục
daily step count|số bước đi mỗi ngày
hydration level|mức độ đủ nước
healthy habit|thói quen lành mạnh
balanced diet|chế độ ăn cân bằng
health warning|cảnh báo sức khỏe
medical record|hồ sơ y tế
clinic reception|quầy tiếp nhận phòng khám
waiting room|phòng chờ
patient care|chăm sóc bệnh nhân
health advice|lời khuyên sức khỏe
wellness program|chương trình chăm sóc sức khỏe
vaccination record|sổ tiêm chủng
healing process|quá trình hồi phục
medical emergency|tình huống cấp cứu
health clinic|phòng khám sức khỏe
`.trim(),
  },
  {
    id: 'technology',
    title: 'technology',
    relatedTopic: 'work',
    words: `
mobile application|ứng dụng di động
user account|tài khoản người dùng
profile picture|ảnh đại diện
security setting|cài đặt bảo mật
password manager|trình quản lý mật khẩu
two-factor authentication|xác thực hai yếu tố
privacy setting|cài đặt quyền riêng tư
software update|bản cập nhật phần mềm
operating system|hệ điều hành
storage space|dung lượng lưu trữ
cloud storage|lưu trữ đám mây
backup copy|bản sao lưu
file format|định dạng tệp
folder structure|cấu trúc thư mục
search engine|công cụ tìm kiếm
web browser|trình duyệt web
browser tab|thẻ trình duyệt
internet connection|kết nối internet
wireless network|mạng không dây
signal strength|cường độ tín hiệu
network password|mật khẩu mạng
charging cable|cáp sạc
power bank|sạc dự phòng
touch screen|màn hình cảm ứng
screen brightness|độ sáng màn hình
keyboard shortcut|phím tắt
voice command|lệnh thoại
video call|cuộc gọi video
message notification|thông báo tin nhắn
digital calendar|lịch điện tử
online payment|thanh toán trực tuyến
payment gateway|cổng thanh toán
data transfer|truyền dữ liệu
download speed|tốc độ tải xuống
upload limit|giới hạn tải lên
source code|mã nguồn
software developer|nhà phát triển phần mềm
user interface|giao diện người dùng
accessibility feature|tính năng hỗ trợ tiếp cận
technical support|hỗ trợ kỹ thuật
device compatibility|khả năng tương thích thiết bị
screen reader|trình đọc màn hình
digital footprint|dấu vết kỹ thuật số
online safety|an toàn trực tuyến
cybersecurity risk|rủi ro an ninh mạng
data protection|bảo vệ dữ liệu
smart device|thiết bị thông minh
wireless headphones|tai nghe không dây
portable speaker|loa di động
device setting|cài đặt thiết bị
`.trim(),
  },
  {
    id: 'nature',
    title: 'nature',
    relatedTopic: 'health',
    words: `
wildlife reserve|khu bảo tồn động vật hoang dã
national park|vườn quốc gia
mountain range|dãy núi
rock formation|khối đá tự nhiên
coastal cliff|vách đá ven biển
rainforest canopy|tán rừng mưa nhiệt đới
forest floor|nền rừng
woodland path|đường mòn trong rừng
wetland habitat|môi trường sống đất ngập nước
coral reef|rạn san hô
ocean current|dòng hải lưu
sea level|mực nước biển
tidal pool|vũng thủy triều
freshwater lake|hồ nước ngọt
waterfall basin|lòng hồ dưới thác
desert landscape|cảnh quan sa mạc
grassland ecosystem|hệ sinh thái đồng cỏ
wildflower meadow|đồng cỏ hoa dại
tree branch|cành cây
tree trunk|thân cây
leaf litter|lớp lá mục
plant root|rễ cây
seedling growth|sự phát triển của cây non
pollinator species|loài thụ phấn
bird migration|sự di cư của chim
animal footprint|dấu chân động vật
nesting season|mùa làm tổ
food chain|chuỗi thức ăn
natural habitat|môi trường sống tự nhiên
endangered species|loài có nguy cơ tuyệt chủng
native plant|thực vật bản địa
invasive species|loài xâm lấn
soil quality|chất lượng đất
rocky shore|bờ biển nhiều đá
climate pattern|mô hình khí hậu
seasonal rainfall|lượng mưa theo mùa
heat wave|đợt nắng nóng
heavy snowfall|tuyết rơi dày
strong wind|gió mạnh
morning mist|sương mù buổi sáng
clear night sky|bầu trời đêm quang đãng
stargazing spot|địa điểm ngắm sao
sunrise view|cảnh bình minh
sunset glow|ánh hoàng hôn
natural resource|tài nguyên thiên nhiên
conservation area|khu bảo tồn
habitat loss|sự mất môi trường sống
forest fire|cháy rừng
renewable energy|năng lượng tái tạo
nature trail|đường mòn thiên nhiên
`.trim(),
  },
  {
    id: 'shopping',
    title: 'shopping',
    relatedTopic: 'daily-life',
    words: `
shopping receipt|hóa đơn mua hàng
price tag|nhãn giá
shopping basket|giỏ mua hàng
checkout counter|quầy thanh toán
customer service desk|quầy dịch vụ khách hàng
store credit|tín dụng cửa hàng
return policy|chính sách đổi trả
refund request|yêu cầu hoàn tiền
exchange item|mặt hàng đổi
size chart|bảng kích cỡ
fitting room|phòng thử đồ
shopping trolley|xe đẩy mua hàng
cash register|máy tính tiền
contactless payment|thanh toán không tiếp xúc
loyalty card|thẻ khách hàng thân thiết
discount code|mã giảm giá
seasonal sale|đợt giảm giá theo mùa
clearance section|khu hàng thanh lý
special offer|ưu đãi đặc biệt
bulk purchase|mua hàng số lượng lớn
product warranty|bảo hành sản phẩm
delivery address|địa chỉ giao hàng
delivery window|khung giờ giao hàng
shipping fee|phí vận chuyển
order confirmation|xác nhận đơn hàng
order number|mã đơn hàng
stock availability|tình trạng còn hàng
out-of-stock notice|thông báo hết hàng
product description|mô tả sản phẩm
customer review|đánh giá của khách hàng
brand name|tên thương hiệu
store display|khu trưng bày cửa hàng
shopping center|trung tâm mua sắm
department store|cửa hàng bách hóa
convenience store|cửa hàng tiện lợi
local market|chợ địa phương
online marketplace|chợ trực tuyến
gift voucher|phiếu quà tặng
shopping preference|sở thích mua sắm
purchase history|lịch sử mua hàng
price comparison|so sánh giá
quality check|kiểm tra chất lượng
product sample|mẫu thử sản phẩm
reusable bag|túi tái sử dụng
shopping receipt copy|bản sao hóa đơn mua hàng
cash payment|thanh toán tiền mặt
bank card|thẻ ngân hàng
monthly spending|chi tiêu hằng tháng
consumer choice|lựa chọn của người tiêu dùng
online order|đơn hàng trực tuyến
`.trim(),
  },
  {
    id: 'emotions',
    title: 'emotions',
    relatedTopic: 'communication',
    words: `
feeling of relief|cảm giác nhẹ nhõm
moment of joy|khoảnh khắc vui sướng
wave of sadness|cơn buồn bã
burst of laughter|tràng cười bật ra
sense of belonging|cảm giác thuộc về
feeling of loneliness|cảm giác cô đơn
state of confusion|trạng thái bối rối
sign of frustration|dấu hiệu thất vọng
source of comfort|nguồn an ủi
cause for concern|lý do đáng lo ngại
personal disappointment|nỗi thất vọng cá nhân
quiet confidence|sự tự tin điềm tĩnh
growing anxiety|sự lo lắng tăng dần
social pressure|áp lực xã hội
fear of failure|nỗi sợ thất bại
fear of change|nỗi sợ thay đổi
feeling of guilt|cảm giác tội lỗi
moment of embarrassment|khoảnh khắc ngượng ngùng
deep gratitude|lòng biết ơn sâu sắc
mutual respect|sự tôn trọng lẫn nhau
strong attachment|sự gắn bó sâu sắc
emotional response|phản ứng cảm xúc
emotional support|sự hỗ trợ tinh thần
emotional balance|sự cân bằng cảm xúc
personal boundary|ranh giới cá nhân
sense of achievement|cảm giác đạt được thành tựu
feeling of pride|cảm giác tự hào
unexpected surprise|sự bất ngờ ngoài dự kiến
lasting regret|nỗi hối tiếc dai dẳng
brief moment of panic|khoảnh khắc hoảng sợ ngắn
calm state of mind|trạng thái tinh thần bình tĩnh
positive outlook|cái nhìn lạc quan
negative impression|ấn tượng tiêu cực
inner strength|sức mạnh nội tâm
coping strategy|cách ứng phó
stress response|phản ứng với căng thẳng
mood change|sự thay đổi tâm trạng
emotional trigger|yếu tố khơi gợi cảm xúc
feeling of hope|cảm giác hy vọng
shared excitement|niềm phấn khích chung
genuine affection|tình cảm chân thành
personal motivation|động lực cá nhân
sense of security|cảm giác an toàn
moment of hesitation|khoảnh khắc do dự
feeling of curiosity|cảm giác tò mò
deep concern|mối quan tâm sâu sắc
emotional reaction|phản ứng cảm xúc
source of happiness|nguồn hạnh phúc
feeling of acceptance|cảm giác được chấp nhận
emotional awareness|nhận thức cảm xúc
`.trim(),
  },
  {
    id: 'communication',
    title: 'communication',
    relatedTopic: 'education',
    words: `
conversation starter|câu mở đầu cuộc trò chuyện
follow-up question|câu hỏi tiếp nối
clear explanation|lời giải thích rõ ràng
main point|ý chính
supporting detail|chi tiết bổ trợ
spoken message|thông điệp được nói ra
written message|tin nhắn bằng văn bản
formal greeting|lời chào trang trọng
friendly greeting|lời chào thân thiện
polite request|lời yêu cầu lịch sự
direct response|câu trả lời trực tiếp
brief reply|câu trả lời ngắn
voice message|tin nhắn thoại
email attachment|tệp đính kèm email
email subject line|dòng tiêu đề email
telephone conversation|cuộc trò chuyện qua điện thoại
video conference|hội nghị truyền hình
public announcement|thông báo công khai
press release|thông cáo báo chí
news report|bản tin
body language|ngôn ngữ cơ thể
facial expression|biểu cảm khuôn mặt
eye contact|giao tiếp bằng mắt
hand gesture|cử chỉ tay
speaking turn|lượt nói
active listening|lắng nghe chủ động
communication barrier|rào cản giao tiếp
language barrier|rào cản ngôn ngữ
tone of voice|ngữ điệu giọng nói
word choice|cách chọn từ
common expression|cách diễn đạt thông dụng
idiomatic phrase|cụm từ thành ngữ
precise wording|cách diễn đạt chính xác
conversation topic|chủ đề trò chuyện
meeting invitation|lời mời họp
calendar invite|lời mời trên lịch
contact information|thông tin liên hệ
mailing address|địa chỉ nhận thư
telephone number|số điện thoại
emergency contact|người liên hệ khẩn cấp
communication channel|kênh giao tiếp
group chat|trò chuyện nhóm
online discussion|thảo luận trực tuyến
public speaking|nói trước công chúng
presentation slide|trang trình chiếu
question-and-answer session|phiên hỏi đáp
feedback form|biểu mẫu phản hồi
communication skill|kỹ năng giao tiếp
meaningful conversation|cuộc trò chuyện có ý nghĩa
conversation etiquette|quy tắc ứng xử khi trò chuyện
`.trim(),
  },
];

const advancedWords = `
abundance|sự dồi dào
accountability|trách nhiệm giải trình
adaptability|khả năng thích nghi
advocacy|sự ủng hộ
ambiguity|sự mơ hồ
anomaly|điều bất thường
apprehension|sự lo ngại
arbitration|sự phân xử
aspiration|khát vọng
assumption|giả định
autonomy|quyền tự chủ
benchmark|tiêu chuẩn đối chiếu
coherence|tính mạch lạc
collaboration|sự hợp tác
compassion|lòng trắc ẩn
compliance|sự tuân thủ
concession|sự nhượng bộ
consensus|sự đồng thuận
constraint|sự hạn chế
controversy|tranh cãi
credibility|độ tin cậy
criterion|tiêu chí
deprivation|sự thiếu thốn
discrepancy|sự khác biệt
discretion|sự thận trọng
diversity|sự đa dạng
efficiency|hiệu quả
eloquence|sự hùng biện
empathy|sự đồng cảm
endeavor|nỗ lực
equity|sự công bằng
ethical dilemma|tình thế tiến thoái lưỡng nan về đạo đức
exacerbation|sự làm trầm trọng thêm
feasibility|tính khả thi
fluctuation|sự biến động
framework|khuôn khổ
hierarchy|thứ bậc
implication|hệ quả
incentive|động lực khuyến khích
inclination|khuynh hướng
inconsistency|sự không nhất quán
inequality|sự bất bình đẳng
innovation|sự đổi mới
integrity|tính chính trực
intervention|sự can thiệp
intuition|trực giác
legitimacy|tính chính đáng
likelihood|khả năng xảy ra
magnitude|quy mô
methodology|phương pháp luận
mitigation|sự giảm nhẹ
momentum|đà phát triển
nuance|sắc thái tinh tế
obstacle|trở ngại
outcome|kết quả
paradigm|mô hình tư duy
perception|nhận thức
prerequisite|điều kiện tiên quyết
proficiency|năng lực thành thạo
proportion|tỷ lệ
prosperity|sự thịnh vượng
resilience|khả năng phục hồi
resolution|giải pháp
retention|sự duy trì
rigor|tính nghiêm ngặt
scarcity|sự khan hiếm
scope|phạm vi
shortcoming|điểm thiếu sót
stability|sự ổn định
subsidy|khoản trợ cấp
substantive change|thay đổi đáng kể
sustainability|tính bền vững
threshold|ngưỡng
transparency|tính minh bạch
uncertainty|sự không chắc chắn
validity|tính hợp lệ
viability|khả năng tồn tại
vulnerability|điểm dễ bị tổn thương
withdrawal|sự rút lui
acquisition|sự tiếp nhận
allocation|sự phân bổ
assertion|lời khẳng định
attainment|sự đạt được
capacity|năng lực
convergence|sự hội tụ
deviation|sự sai lệch
dissemination|sự phổ biến
durability|độ bền
expenditure|khoản chi tiêu
exposure|sự tiếp xúc
inference|sự suy luận
longevity|tuổi thọ
mechanism|cơ chế
negotiation|sự đàm phán
obligation|nghĩa vụ
precedent|tiền lệ
reconciliation|sự hòa giải
speculation|sự suy đoán
discourse|diễn ngôn
repercussion|hệ quả
`.trim();

function parseWordLines(lines) {
  return lines.split('\n').map((line) => {
    const [word, meaning] = line.split('|');
    return { word: word.trim(), meaning: meaning.trim() };
  });
}

const vocabularyExpansion = [];
for (const theme of themes) {
  const words = parseWordLines(theme.words);
  if (words.length !== 50) {
    throw new Error(`Expected 50 new entries for ${theme.id}, received ${words.length}`);
  }
  words.forEach(({ word, meaning }, index) => {
    vocabularyExpansion.push({
      id: `expanded_${theme.id}_${String(index + 1).padStart(3, '0')}`,
      word,
      meaning,
      partOfSpeech: 'noun',
      synonyms: [],
      wordForms: [],
      examples: [`She added "${word}" to her vocabulary list.`],
      level: levels[index % levels.length],
      groups: [theme.id, theme.relatedTopic],
    });
  });
}

const levelCounts = Object.fromEntries(levels.map((level) => [level, 0]));
for (const word of vocabularyExpansion) {
  if (levelCounts[word.level] < 100) {
    word.groups.push(word.level.toLowerCase());
    levelCounts[word.level] += 1;
  }
}

const c1Words = parseWordLines(advancedWords);
if (c1Words.length !== 100) {
  throw new Error(`Expected 100 new C1 entries, received ${c1Words.length}`);
}
c1Words.forEach(({ word, meaning }, index) => {
  vocabularyExpansion.push({
    id: `expanded_c1_${String(index + 1).padStart(3, '0')}`,
    word,
    meaning,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: [`The word "${word}" is common in advanced English discussions.`],
    level: 'C1',
    groups: ['c1'],
  });
});

module.exports = { vocabularyExpansion };
