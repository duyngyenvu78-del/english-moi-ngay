import type { Level, Topic, Word } from "@/types";

/* word | IPA | nghĩa | ngữ cảnh | ví dụ | dịch ví dụ | đồng nghĩa (,) | mẹo nhớ */
const DATA: Partial<Record<`${Level}.${Topic}`, string>> = {
  "A1.daily": `
hello|/həˈloʊ/|xin chào|Chào hỏi mọi lúc|Hello, nice to meet you.|Xin chào, rất vui được gặp bạn.|hi, hey|“Hê-lô” quen thuộc: nhấn âm sau.
thanks|/θæŋks/|cảm ơn (thân mật)|Nói nhanh với bạn bè|Thanks for your help!|Cảm ơn bạn đã giúp!|cheers, thank you|Nhớ đặt lưỡi giữa răng cho âm /θ/.
sorry|/ˈsɑːri/|xin lỗi|Khi làm phiền hoặc mắc lỗi|Sorry, I'm late.|Xin lỗi, tôi đến trễ.|excuse me, my bad|Sorry: đã làm rồi; Excuse me: sắp làm phiền.
please|/pliːz/|làm ơn|Yêu cầu lịch sự|Can I have water, please?|Cho tôi xin nước được không?|kindly|Thêm “please” cuối câu là lịch sự ngay.
help|/help/|giúp đỡ|Nhờ ai đó|Can you help me?|Bạn giúp tôi được không?|assist, support|help me + V: help me carry this.
friend|/frend/|bạn bè|Nói về người quen|She is my best friend.|Cô ấy là bạn thân nhất của tôi.|buddy, pal|fri-END: bạn tới cuối cùng.
name|/neɪm/|tên|Làm quen|What's your name?|Bạn tên gì?|title|Nhớ đọc đủ âm /m/ cuối.
today|/təˈdeɪ/|hôm nay|Hỏi thăm|What are you doing today?|Hôm nay bạn làm gì?|this day|to + day.
happy|/ˈhæpi/|vui|Cảm xúc|I'm happy to see you.|Rất vui được gặp bạn.|glad, pleased|Trái nghĩa: sad.`,
  "A1.life": `
family|/ˈfæməli/|gia đình|Nói về người thân|I live with my family.|Tôi sống với gia đình.|relatives, folks|F-A-M: Father And Mother.
breakfast|/ˈbrekfəst/|bữa sáng|Thói quen buổi sáng|I have breakfast at seven.|Tôi ăn sáng lúc 7 giờ.|morning meal|break + fast: phá cơn đói qua đêm.
hungry|/ˈhʌŋɡri/|đói|Trước bữa ăn|I'm so hungry!|Tôi đói quá!|starving, peckish|hungry (đói) khác angry (giận).
tired|/ˈtaɪərd/|mệt|Sau ngày dài|I'm tired today.|Hôm nay tôi mệt.|exhausted, sleepy|tire là lốp xe: chạy mòn lốp thì mệt.
water|/ˈwɔːtər/|nước|Ăn uống|Drink more water.|Uống nhiều nước hơn.|H2O|Giọng Mỹ đọc “wa-der”.
sleep|/sliːp/|ngủ|Thói quen|I sleep at eleven.|Tôi ngủ lúc 11 giờ.|rest|go to bed = đi ngủ.
clean|/kliːn/|sạch; dọn dẹp|Việc nhà|I clean my room on Sunday.|Tôi dọn phòng vào Chủ nhật.|tidy|Trái nghĩa: dirty.
weather|/ˈweðər/|thời tiết|Tán gẫu|The weather is nice today.|Hôm nay trời đẹp.|climate|Câu mở chuyện quen thuộc.`,
  "A1.travel": `
ticket|/ˈtɪkɪt/|vé|Ở bến xe, rạp phim|Two tickets, please.|Cho tôi hai vé.|pass|“Tí-kịt” cầm tay là vào cửa.
street|/striːt/|đường phố|Hỏi đường|My hotel is on this street.|Khách sạn tôi ở trên đường này.|road, avenue|Giữ âm /s/ đầu: s-treet.
left|/left/|bên trái|Chỉ đường|Turn left at the bank.|Rẽ trái ở ngân hàng.|left-hand side|left: chữ L như bàn tay trái.
expensive|/ɪkˈspensɪv/|đắt|Mua sắm|This bag is too expensive.|Cái túi này đắt quá.|pricey, costly|ex + pens: mua bút mà đắt.
airport|/ˈerpɔːrt/|sân bay|Di chuyển|We're going to the airport.|Chúng tôi đang ra sân bay.|airfield|air + port: cảng trên không.
map|/mæp/|bản đồ|Hỏi đường|Can you show me on the map?|Chỉ trên bản đồ giúp tôi?|chart|Đừng quên âm /p/ cuối.
near|/nɪr/|gần|Hỏi đường|Is there a bank near here?|Gần đây có ngân hàng không?|close to|Trái nghĩa: far.`,
  "A2.daily": `
actually|/ˈæktʃuəli/|thật ra|Đính chính nhẹ nhàng|Actually, I prefer tea.|Thật ra tôi thích trà hơn.|in fact|Không có nghĩa “hiện tại” (đó là currently).
borrow|/ˈbɑːroʊ/|mượn|Xin dùng tạm đồ|Can I borrow your pen?|Cho mình mượn bút nhé?|take on loan|borrow = lấy vào; lend = đưa ra.
invite|/ɪnˈvaɪt/|mời|Rủ đi chơi|She invited me to dinner.|Cô ấy mời tôi ăn tối.|ask out, have over|Danh từ: invitation.
agree|/əˈɡriː/|đồng ý|Thảo luận|I agree with you.|Tôi đồng ý với bạn.|concur|Nói “I agree”, không nói “I am agree”.
decide|/dɪˈsaɪd/|quyết định|Lựa chọn|I can't decide what to wear.|Tôi không biết nên mặc gì.|choose, make up one's mind|decide + to V.
remember|/rɪˈmembər/|nhớ|Nhắc nhở|Remember to call me.|Nhớ gọi cho tôi nhé.|recall|remember to V (nhớ làm) ≠ V-ing (nhớ đã làm).
probably|/ˈprɑːbəbli/|có lẽ, chắc là|Phỏng đoán|I'll probably stay home.|Chắc tôi ở nhà.|likely|Nói nhanh: “prob-ly”.
enough|/ɪˈnʌf/|đủ|Ăn uống, số lượng|That's enough, thanks.|Vậy đủ rồi, cảm ơn.|sufficient|Đuôi -gh đọc /f/.
worried|/ˈwɜːrid/|lo lắng|Cảm xúc|I'm worried about the test.|Tôi lo bài kiểm tra.|anxious, concerned|worried about + N.`,
  "A2.work": `
meeting|/ˈmiːtɪŋ/|cuộc họp|Văn phòng|I have a meeting at three.|Tôi có họp lúc 3 giờ.|conference, catch-up|meet + ing.
deadline|/ˈdedlaɪn/|hạn chót|Quản lý công việc|The deadline is Friday.|Hạn chót là thứ Sáu.|due date|dead + line: vạch không được vượt.
upload|/ˌʌpˈloʊd/|tải lên|Công nghệ|Please upload the file.|Hãy tải tệp lên.|post, send|up = lên, down = xuống.
colleague|/ˈkɑːliːɡ/|đồng nghiệp|Giới thiệu người làm cùng|This is my colleague, Nam.|Đây là đồng nghiệp của tôi, Nam.|coworker, teammate|Đuôi -league như “cùng liên đoàn”.
office|/ˈɔːfɪs/|văn phòng|Công sở|I'm at the office.|Tôi đang ở văn phòng.|workplace|at the office (không dùng “in company”).
send|/send/|gửi|Email, chat|Send me the link.|Gửi tôi đường dẫn.|forward|send – sent – sent.
busy|/ˈbɪzi/|bận|Lịch hẹn|I'm busy this afternoon.|Chiều nay tôi bận.|tied up|Chữ u đọc /ɪ/.
password|/ˈpæswɜːrd/|mật khẩu|Công nghệ|I forgot my password.|Tôi quên mật khẩu.|passcode|pass + word.`,
  "A2.travel": `
reservation|/ˌrezərˈveɪʃən/|sự đặt chỗ|Khách sạn, nhà hàng|I have a reservation under Minh.|Tôi có đặt chỗ tên Minh.|booking|reserve = giữ trước.
luggage|/ˈlʌɡɪdʒ/|hành lý|Sân bay|Where can I leave my luggage?|Tôi gửi hành lý ở đâu được?|baggage, bags|Không đếm được: a piece of luggage.
delay|/dɪˈleɪ/|trì hoãn|Chuyến bay, tàu|Our flight was delayed.|Chuyến bay bị hoãn.|postpone, hold up|de + lay: đặt xuống để sau.
receipt|/rɪˈsiːt/|hóa đơn, biên lai|Sau khi trả tiền|Could I have the receipt?|Cho tôi xin biên lai?|bill, invoice|Chữ p câm.
boarding pass|/ˈbɔːrdɪŋ pæs/|thẻ lên máy bay|Sân bay|May I see your boarding pass?|Cho tôi xem thẻ lên máy bay.|ticket|board = lên tàu, máy bay.
sightseeing|/ˈsaɪtsiːɪŋ/|tham quan|Du lịch|We went sightseeing all day.|Chúng tôi đi tham quan cả ngày.|touring|go sightseeing.
book|/bʊk/|đặt trước|Khách sạn|I'd like to book a room.|Tôi muốn đặt phòng.|reserve|Ghi tên vào “sổ” (book).`,
  "B1.daily": `
figure out|/ˈfɪɡjər aʊt/|tìm ra, hiểu ra|Giải quyết vấn đề|I can't figure out this app.|Tôi không hiểu nổi cái app này.|work out, understand|figure (hình) hiện ra out ngoài.
hang out|/hæŋ aʊt/|đi chơi, tụ tập|Với bạn bè|Let's hang out this weekend.|Cuối tuần đi chơi đi.|chill, spend time|Treo (hang) mình ở ngoài (out).
look forward to|/lʊk ˈfɔːrwərd tu/|mong chờ|Kết thúc email, hẹn gặp|I look forward to seeing you.|Tôi mong được gặp bạn.|anticipate|to + V-ing, không phải V nguyên mẫu.
reliable|/rɪˈlaɪəbəl/|đáng tin cậy|Nhận xét người, đồ|He's a very reliable friend.|Anh ấy là người bạn rất đáng tin.|dependable, trustworthy|rely + able: dựa vào được.
run out of|/rʌn aʊt əv/|hết, cạn|Sinh hoạt|We've run out of milk.|Nhà hết sữa rồi.|use up|Chạy (run) ra ngoài (out) là hết.
end up|/end ʌp/|rốt cuộc lại|Kể chuyện|We ended up staying home.|Cuối cùng chúng tôi ở nhà.|finish up|end up + V-ing.
get along|/ɡet əˈlɔːŋ/|hòa hợp|Quan hệ|I get along with my boss.|Tôi hợp với sếp.|click, get on|get along with + người.
make sense|/meɪk sens/|hợp lý, dễ hiểu|Trao đổi|That doesn't make sense.|Vậy không hợp lý.|add up|Dùng make, không dùng “have sense”.`,
  "B1.work": `
schedule|/ˈskedʒuːl/|lịch trình; lên lịch|Sắp xếp họp|Can we schedule a call?|Mình hẹn một cuộc gọi nhé?|plan, arrange|US /ˈske-/, UK /ˈʃe-/.
follow up|/ˌfɑːloʊ ˈʌp/|trao đổi tiếp, nhắc lại|Sau họp, sau email|I'll follow up with an email.|Tôi sẽ gửi email trao đổi tiếp.|check in, chase|follow (theo) đến cùng (up).
feedback|/ˈfiːdbæk/|phản hồi, góp ý|Đánh giá công việc|Thanks for the feedback.|Cảm ơn góp ý của bạn.|comments, input|Không đếm được: không có “feedbacks”.
deploy|/dɪˈplɔɪ/|triển khai phần mềm|Đội kỹ thuật|We deploy every Tuesday.|Chúng tôi triển khai mỗi thứ Ba.|release, ship|Triển (deploy) quân ra trận.
brainstorm|/ˈbreɪnstɔːrm/|động não tìm ý|Họp nhóm|Let's brainstorm some ideas.|Cùng nghĩ vài ý tưởng nào.|bounce ideas around|Bão (storm) trong não.
prioritize|/praɪˈɔːrətaɪz/|ưu tiên|Quản lý việc|We need to prioritize bugs.|Cần ưu tiên xử lý lỗi.|rank|prior = trước.
troubleshoot|/ˈtrʌbəlʃuːt/|tìm và sửa sự cố|Kỹ thuật|I'm troubleshooting the server.|Tôi đang dò lỗi máy chủ.|debug, diagnose|trouble + shoot: bắn rắc rối.`,
  "B1.life": `
habit|/ˈhæbɪt/|thói quen|Phát triển bản thân|Reading is a good habit.|Đọc sách là thói quen tốt.|routine, practice|habit cá nhân; custom là phong tục.
afford|/əˈfɔːrd/|đủ khả năng chi trả|Tiền bạc|I can't afford a new car.|Tôi không đủ tiền mua xe mới.|manage, pay for|Thường đi với can/can't.
commute|/kəˈmjuːt/|đi lại đi làm|Buổi sáng tối|My commute takes an hour.|Tôi đi làm mất một tiếng.|journey to work|com + mute: ngồi im trên xe.
chores|/tʃɔːrz/|việc nhà|Sinh hoạt gia đình|We share the chores.|Chúng tôi chia nhau việc nhà.|housework|“Chó-z” cũng phải trông: việc nhà.`,
  "B1.slang": `
chill|/tʃɪl/|thư giãn; dễ tính|Rất thân mật|Just chill at home tonight.|Tối nay cứ thư giãn ở nhà.|relax, unwind|chill = mát → đầu óc mát mẻ.
hang in there|/ˌhæŋ ɪn ˈðer/|cố lên nhé|Động viên|Hang in there, you got this.|Cố lên, bạn làm được mà.|keep going|Bám (hang) lại, đừng buông.
no worries|/noʊ ˈwɜːriz/|không sao đâu|Đáp lời xin lỗi/cảm ơn|No worries, it happens.|Không sao, chuyện thường mà.|no problem, all good|Rất phổ biến ở Úc, Anh, Mỹ.
grab a bite|/ɡræb ə baɪt/|ăn nhanh gì đó|Rủ đi ăn|Wanna grab a bite?|Đi kiếm gì ăn không?|get some food|grab = chộp, bite = miếng cắn.`,
  "B2.daily": `
procrastinate|/proʊˈkræstɪneɪt/|trì hoãn, lần lữa|Học tập, công việc|I always procrastinate on Mondays.|Thứ Hai tôi toàn lần lữa.|put off, stall|cras = ngày mai (Latin).
overwhelmed|/ˌoʊvərˈwelmd/|quá tải, choáng ngợp|Cảm xúc|I'm a bit overwhelmed right now.|Giờ tôi hơi quá tải.|swamped, snowed under|over + whelm: sóng phủ qua đầu.
compromise|/ˈkɑːmprəmaɪz/|thỏa hiệp|Bất đồng ý kiến|Let's find a compromise.|Mình tìm phương án dung hòa nhé.|middle ground|com + promise: cùng hứa nhường.
genuinely|/ˈdʒenjuɪnli/|thật lòng, thật sự|Nhấn mạnh sự chân thành|I genuinely enjoyed it.|Tôi thật sự rất thích.|truly, honestly|genuine = hàng thật.`,
  "B2.work": `
leverage|/ˈlevərɪdʒ/|tận dụng|Họp chiến lược|We can leverage our data.|Ta có thể tận dụng dữ liệu.|use, capitalize on|lever = đòn bẩy.
bottleneck|/ˈbɑːtəlnek/|nút thắt cổ chai|Quy trình, hiệu năng|Testing is our bottleneck.|Kiểm thử là điểm nghẽn.|choke point|Cổ chai hẹp làm chảy chậm.
stakeholder|/ˈsteɪkhoʊldər/|bên liên quan|Quản lý dự án|Keep stakeholders informed.|Luôn cập nhật cho các bên liên quan.|interested party|stake (phần cược) + holder.
touch base|/tʌtʃ beɪs/|trao đổi nhanh|Công sở|Let's touch base tomorrow.|Mai trao đổi nhanh nhé.|check in, sync|Từ bóng chày: chạm gôn.
pivot|/ˈpɪvət/|đổi hướng chiến lược|Khởi nghiệp|The startup had to pivot.|Công ty khởi nghiệp phải đổi hướng.|shift, change course|Xoay quanh trục.
on the same page|/ɑːn ðə seɪm peɪdʒ/|hiểu thống nhất|Họp|Let's make sure we're on the same page.|Hãy chắc là ta hiểu giống nhau.|aligned|Cùng đọc một trang.
trade-off|/ˈtreɪd ɔːf/|sự đánh đổi|Thiết kế, kỹ thuật|It's a trade-off between speed and cost.|Đó là đánh đổi giữa tốc độ và chi phí.|compromise|trade: đổi cái này lấy cái kia.`,
  "B2.slang": `
spill the tea|/spɪl ðə tiː/|kể chuyện hóng hớt|Giới trẻ, mạng xã hội|Come on, spill the tea!|Nào, kể drama đi!|dish, gossip|Đổ trà ra = đổ chuyện ra.
lowkey|/ˈloʊkiː/|hơi hơi, âm thầm|Bày tỏ nhẹ|I lowkey love this song.|Tôi hơi bị mê bài này.|kind of, secretly|Phím thấp = nói nhỏ.
ghost|/ɡoʊst/|bặt vô âm tín|Hẹn hò, tin nhắn|He totally ghosted me.|Anh ta lặn mất tăm luôn.|ignore, vanish on|Biến mất như ma.
salty|/ˈsɔːlti/|hậm hực, cay cú|Khi ai đó dỗi|Why are you so salty?|Sao bạn cay thế?|bitter, upset|Mặn quá thì khó chịu.`,
  "B2.study": `
evidence|/ˈevɪdəns/|bằng chứng|Tranh luận, nghiên cứu|There's strong evidence for it.|Có bằng chứng vững cho điều đó.|proof, data|Không đếm được.
assume|/əˈsuːm/|cho rằng, giả định|Phân tích|I assumed you knew.|Tôi cứ tưởng bạn biết.|presume, suppose|assume → ass-u-me: đừng đoán mò.
significant|/sɪɡˈnɪfɪkənt/|đáng kể|Báo cáo|We saw a significant change.|Chúng tôi thấy thay đổi đáng kể.|considerable, major|sign: đủ lớn để thành dấu hiệu.`,
  "C1.work": `
streamline|/ˈstriːmlaɪn/|tinh gọn, hợp lý hóa|Cải tiến quy trình|We need to streamline onboarding.|Cần tinh gọn khâu đón người mới.|simplify, optimize|Dòng chảy (stream) thẳng (line).
mitigate|/ˈmɪtɪɡeɪt/|giảm thiểu|Rủi ro|This mitigates the risk.|Điều này giảm thiểu rủi ro.|reduce, alleviate|mit = mềm: làm dịu đi.
ballpark figure|/ˈbɔːlpɑːrk ˌfɪɡjər/|con số ước chừng|Báo giá, ngân sách|Give me a ballpark figure.|Cho tôi con số ước chừng.|rough estimate|Đoán khán giả trong sân bóng.`,
  "C1.daily": `
nuance|/ˈnuːɑːns/|sắc thái tinh tế|Bàn về ngôn ngữ, ý kiến|You're missing the nuance.|Bạn bỏ lỡ sắc thái rồi.|subtlety, shade|“Nu-ăng” từ tiếng Pháp.
reluctant|/rɪˈlʌktənt/|lưỡng lự, miễn cưỡng|Thái độ|I was reluctant to ask.|Tôi ngại hỏi.|hesitant, unwilling|re + luct (vật lộn) với ý định.
take for granted|/teɪk fər ˈɡræntɪd/|coi là đương nhiên|Lòng biết ơn|Don't take her for granted.|Đừng coi cô ấy là đương nhiên.|overlook|granted = được cho sẵn.`,
  "C1.study": `
compelling|/kəmˈpelɪŋ/|thuyết phục mạnh mẽ|Đánh giá lập luận|That's a compelling argument.|Lập luận đó rất thuyết phục.|convincing, persuasive|compel = buộc phải tin.
paradigm|/ˈpærədaɪm/|mô hình tư duy|Học thuật|It changed the whole paradigm.|Nó đổi cả hệ tư duy.|framework, model|Chữ g câm.
scrutinize|/ˈskruːtənaɪz/|xem xét kỹ lưỡng|Kiểm tra, phản biện|Reviewers scrutinize every claim.|Người phản biện soi từng luận điểm.|examine, inspect|Gần với “screw”: vặn hỏi.`,
  "C1.slang": `
on the fence|/ɑːn ðə fens/|còn phân vân|Chưa quyết|I'm still on the fence.|Tôi còn đang phân vân.|undecided, torn|Ngồi trên hàng rào, chưa nhảy bên nào.
call it a day|/kɔːl ɪt ə deɪ/|nghỉ tay thôi|Kết thúc công việc|Let's call it a day.|Hôm nay nghỉ ở đây thôi.|wrap up, knock off|Gọi nó là “một ngày” rồi.`,
  "C2.daily": `
serendipity|/ˌserənˈdɪpəti/|duyên may tình cờ|Kể chuyện|We met by pure serendipity.|Chúng tôi gặp nhau thật tình cờ.|happy accident, fluke|Seren (bình yên) đến bất ngờ.
equivocate|/ɪˈkwɪvəkeɪt/|nói nước đôi|Tranh luận, chính trị|Stop equivocating and answer.|Đừng nói nước đôi nữa, trả lời đi.|hedge, waffle|equi (ngang) + voc (tiếng): hai giọng.
quintessential|/ˌkwɪntɪˈsenʃəl/|tiêu biểu nhất, tinh túy|Khen ngợi, mô tả|Phở is the quintessential breakfast.|Phở là bữa sáng tiêu biểu nhất.|classic, archetypal|quint = nguyên tố thứ năm.`,
  "C2.study": `
ubiquitous|/juːˈbɪkwɪtəs/|có mặt khắp nơi|Công nghệ, xã hội|Smartphones are ubiquitous.|Điện thoại thông minh ở khắp nơi.|omnipresent, pervasive|ubi = “ở đâu” (Latin) → đâu cũng có.
ameliorate|/əˈmiːliəreɪt/|cải thiện (trang trọng)|Văn viết học thuật|Policies to ameliorate poverty.|Chính sách cải thiện đói nghèo.|improve, alleviate|melior = tốt hơn.
dichotomy|/daɪˈkɑːtəmi/|sự lưỡng phân|Phân tích|It's a false dichotomy.|Đó là sự lưỡng phân giả.|split, division|di = hai + tomy = cắt.`,
  "B1.travel": `
layover|/ˈleɪoʊvər/|thời gian quá cảnh|Chuyến bay|I have a five-hour layover.|Tôi quá cảnh 5 tiếng.|stopover|lay over: nằm lại giữa đường.
off the beaten path|/ɔːf ðə ˈbiːtən pæθ/|nơi ít người biết|Phượt|We love places off the beaten path.|Chúng tôi thích nơi ít người tới.|remote, hidden|Ra khỏi lối mòn.
jet lag|/ˈdʒet læɡ/|mệt do lệch múi giờ|Bay đường dài|I still have jet lag.|Tôi còn bị lệch múi giờ.|time-zone fatigue|lag = trễ nhịp.`,
  "B2.life": `
burnout|/ˈbɜːrnaʊt/|kiệt sức vì làm việc|Sức khỏe|She's close to burnout.|Cô ấy sắp kiệt sức.|exhaustion|Cháy (burn) đến hết (out).
self-discipline|/ˌself ˈdɪsəplɪn/|tính tự giác|Phát triển bản thân|It takes self-discipline.|Cần tính tự giác.|willpower|Kỷ luật với chính mình.
mindful|/ˈmaɪndfəl/|chú tâm, ý thức|Lối sống|Be mindful of your spending.|Để ý chi tiêu nhé.|aware, conscious|mind + ful.`,
  "C1.life": `
resilient|/rɪˈzɪliənt/|kiên cường, mau phục hồi|Vượt khó|Children are remarkably resilient.|Trẻ con phục hồi rất giỏi.|tough, adaptable|re + salire: bật trở lại.
complacent|/kəmˈpleɪsənt/|tự mãn|Cảnh báo|We can't afford to get complacent.|Ta không được phép tự mãn.|smug, self-satisfied|Quá “placid” (yên) với mình.
meticulous|/məˈtɪkjələs/|tỉ mỉ|Khen ngợi|He keeps meticulous records.|Anh ấy ghi chép rất tỉ mỉ.|thorough, painstaking|Kỹ tới từng li.`,
  "C1.travel": `
itinerary|/aɪˈtɪnəreri/|lịch trình chuyến đi|Lập kế hoạch|Our itinerary is packed.|Lịch trình của ta kín đặc.|travel plan|iter = con đường (Latin).
immerse|/ɪˈmɜːrs/|đắm mình vào|Trải nghiệm|I want to immerse myself in the culture.|Tôi muốn đắm mình vào văn hóa đó.|absorb, engross|immerse oneself in.`,
  "C2.work": `
obfuscate|/ˈɑːbfəskeɪt/|làm cho khó hiểu|Phản biện|The report obfuscates the real issue.|Báo cáo làm mờ vấn đề thật.|cloud, muddy|fusc = tối (Latin).
perfunctory|/pərˈfʌŋktəri/|làm chiếu lệ|Thái độ|He gave a perfunctory nod.|Anh ta gật cho có.|cursory, token|“Làm cho xong chức phận (function)”.
inflection point|/ɪnˈflekʃən pɔɪnt/|điểm bước ngoặt|Chiến lược|AI is at an inflection point.|AI đang ở bước ngoặt.|turning point|Điểm đồ thị đổi độ cong.`,
  "C2.life": `
equanimity|/ˌekwəˈnɪməti/|sự điềm tĩnh|Tâm lý|She faced it with equanimity.|Cô ấy đón nhận điềm tĩnh.|composure, calm|equ (cân bằng) + anim (tâm).
ephemeral|/ɪˈfemərəl/|phù du, chóng qua|Suy ngẫm|Fame can be ephemeral.|Danh tiếng có thể phù du.|fleeting, transient|Gốc Hy Lạp: “trong một ngày”.`,
};

export const SEED_WORDS: Word[] = Object.entries(DATA).flatMap(([group, block]) => {
  const [level, topic] = group.split(".") as [Level, Topic];
  return block!
    .trim()
    .split("\n")
    .map((line) => {
      const [word, ipa, meaning, context, example, exampleVi, synonyms, tip] = line.split("|");
      return {
        id: `seed-${word.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`,
        word,
        ipa,
        meaning,
        context,
        example,
        exampleVi,
        synonyms: synonyms.split(", "),
        tip,
        level,
        topic,
        source: "seed" as const,
      };
    });
});
