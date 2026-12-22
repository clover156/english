export interface StoryLine {
  speaker: 'A' | 'B';
  name: string;
  textEn: string;
  textVi: string;
}

export interface StoryQuestion {
  id: string;
  questionEn: string;
  questionVi: string;
  options: Array<{ id: string; textEn: string; textVi: string }>;
  correctId: string;
  explainVi: string;
  explainEn: string;
}

export interface StoryEpisode {
  id: string;
  seasonId: string;
  episodeNumber: number;
  titleEn: string;
  titleVi: string;
  durationLabel: string;
  cefrLabel: string;
  coverSrc: string;
  settingVi: string;
  settingEn: string;
  recapVi?: string;
  recapEn?: string;
  lines: StoryLine[];
  questions: StoryQuestion[];
  cliffhangerVi: string;
  cliffhangerEn: string;
  nextEpisodeTeaserVi: string;
  nextEpisodeTeaserEn: string;
}

export interface StorySeason {
  id: string;
  titleEn: string;
  titleVi: string;
  subtitleVi: string;
  subtitleEn: string;
  castLabel: string;
  audienceTagVi: string;
  audienceTagEn: string;
  cefrRange: string;
  coverSrc: string;
  episodes: StoryEpisode[];
}

export const STORY_SEASONS: StorySeason[] = [
  {
    id: 'office-crisis',
    titleEn: 'The 9 AM Crisis',
    titleVi: 'Biến lúc 9 giờ sáng',
    subtitleVi: 'Chuyện văn phòng vừa thật vừa hài của Leo & Maya — mỗi tập 75 giây, nghe xong chỉ muốn bật tập sau.',
    subtitleEn: 'Relatable, witty office drama with Leo & Maya — 75-second episodes that end on a cliffhanger.',
    castLabel: 'Leo & Maya',
    audienceTagVi: 'Người đi làm · Công sở',
    audienceTagEn: 'Workplace · Everyday Office',
    cefrRange: 'A2–B1',
    coverSrc: '/assets/lessons/meeting.jpg',
    episodes: [
      {
        id: 'office-ep-1',
        seasonId: 'office-crisis',
        episodeNumber: 1,
        titleEn: 'The Double-Booked Room',
        titleVi: 'Phòng họp bị đặt trùng giờ',
        durationLabel: '~70s',
        cefrLabel: 'A2–B1',
        coverSrc: '/assets/lessons/meeting.jpg',
        settingVi: '8:45 sáng thứ Hai — 15 phút nữa họp khách hàng lớn thì phòng họp quen đã kín lịch.',
        settingEn: '8:45 AM Monday — 15 minutes before the big client pitch, the main room is already taken.',
        lines: [
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Leo, please tell me you already set up the projector in Room B.',
            textVi: 'Leo ơi, nói với mình là bạn đã bật sẵn máy chiếu ở phòng B rồi đi.',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'I just walked over there, and the sales team is inside with twelve people and a box of donuts.',
            textVi: 'Mình vừa đi sang đó, thấy đội sales đang ngồi 12 người với cả hộp bánh donut bên trong rồi.',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Wait, what? We booked Room B last Thursday! Our biggest client is walking through the front door in twelve minutes.',
            textVi: 'Khoan, gì cơ? Mình đặt phòng B từ thứ Năm tuần trước mà! Khách lớn nhất của team 12 phút nữa là bước vào cửa rồi.',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'Turns out their manager changed the calendar last night and forgot to tell anyone.',
            textVi: 'Hóa ra quản lý bên họ đổi lịch tối qua mà quên báo cho ai cả.',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Okay, don’t panic. Is the small glass room on the fourth floor free?',
            textVi: 'Được rồi, bình tĩnh nào. Phòng kính nhỏ trên tầng 4 có trống không?',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'It’s free, and the Wi-Fi works, though the screen is a bit smaller. At least it has a great view.',
            textVi: 'Trống đấy, Wi-Fi cũng ổn, mỗi tội màn hình hơi nhỏ hơn xíu. Ít nhất là view rất đẹp.',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Perfect. Grab the extra HDMI cable and meet me by the elevator. Oh—wait. My phone just buzzed.',
            textVi: 'Tuyệt. Cầm thêm sợi dây HDMI rồi gặp mình ở thang máy nhé. Khoan đã… điện thoại mình vừa rung.',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'Is it the client? Are they running late?',
            textVi: 'Khách nhắn à? Họ đến trễ hả?',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Worse. It’s our team lead, Alex. He just caught a fever and asked US to lead the entire pitch alone.',
            textVi: 'Còn căng hơn. Sếp nhóm Alex vừa báo sốt cao và nhờ HAI ĐỨA MÌNH tự đứng thuyết trình luôn.',
          },
        ],
        questions: [
          {
            id: 'q1',
            questionEn: 'Why can’t Leo and Maya use Room B?',
            questionVi: 'Tại sao Leo và Maya không dùng được phòng B?',
            options: [
              { id: 'a', textEn: 'The projector is broken.', textVi: 'Máy chiếu bị hỏng.' },
              {
                id: 'b',
                textEn: 'The sales team changed the booking and is already using it.',
                textVi: 'Đội sales đổi lịch mà quên báo và đang ngồi họp trong đó.',
              },
              { id: 'c', textEn: 'The client asked to meet at a café instead.', textVi: 'Khách hàng hẹn ra quán cà phê.' },
            ],
            correctId: 'b',
            explainVi: 'Chuẩn! Quản lý đội sales đổi lịch tối qua mà quên báo nên họ đang chiếm phòng B.',
            explainEn: 'Spot on! The sales manager changed the calendar last night without telling them.',
          },
          {
            id: 'q2',
            questionEn: 'What unexpected message does Maya get at the end?',
            questionVi: 'Cuối đoạn Maya nhận được tin nhắn bất ngờ nào?',
            options: [
              { id: 'a', textEn: 'The client canceled the meeting.', textVi: 'Khách hàng hủy cuộc họp.' },
              {
                id: 'b',
                textEn: 'Their team lead is sick, so they have to lead the pitch themselves.',
                textVi: 'Sếp nhóm báo ốm nên cả hai phải tự đứng thuyết trình.',
              },
              { id: 'c', textEn: 'Room B is finally empty.', textVi: 'Phòng B vừa được trả lại.' },
            ],
            correctId: 'b',
            explainVi: 'Chính xác! Alex vừa sốt cao và giao toàn bộ phần thuyết trình cho Leo & Maya.',
            explainEn: 'Right! Alex caught a fever and asked them to lead the entire pitch.',
          },
        ],
        cliffhangerVi: 'Còn đúng 10 phút trước giờ G, sếp báo ốm đột xuất — mà slide giá cuối cùng lại nằm trong laptop của sếp!',
        cliffhangerEn: 'Ten minutes to go, the team lead is out sick — and the final pricing slide is on HIS laptop!',
        nextEpisodeTeaserVi: 'Tập 2: Bắt đầu cuộc họp trong thế “tay không bắt giặc” — Leo & Maya câu giờ thế nào?',
        nextEpisodeTeaserEn: 'Episode 2: Starting the pitch without the pricing slide — how do they buy time?',
      },
      {
        id: 'office-ep-2',
        seasonId: 'office-crisis',
        episodeNumber: 2,
        titleEn: 'The Missing Slide',
        titleVi: 'Slide báo giá biến mất',
        durationLabel: '~75s',
        cefrLabel: 'A2–B1',
        coverSrc: '/assets/lessons/office.jpg',
        settingVi: '8:56 sáng — Khách đã ngồi vào phòng kính tầng 4, còn slide chốt giá vẫn chưa tải xuống được.',
        settingEn: '8:56 AM — The client is seated on the 4th floor, and the pricing slide is still missing.',
        recapVi: 'Tập trước: Phòng B bị đội sales chiếm, sếp Alex báo sốt cao ngay trước giờ họp khách lớn.',
        recapEn: 'Previously: Sales took Room B, and Alex called in sick minutes before the big pitch.',
        lines: [
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'Okay, the client is grabbing coffee downstairs. We have maybe three minutes.',
            textVi: 'Ổn rồi, khách đang lấy cà phê dưới sảnh. Tụi mình có khoảng 3 phút.',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Good news: Alex sent the deck! Bad news: it’s the old version from last month without the new discount.',
            textVi: 'Tin vui: Alex gửi slide rồi! Tin buồn: đó là bản cũ tháng trước, chưa có mức chiết khấu mới.',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'Wait, I remember the exact numbers from our Friday review. Let me update Slide Nine right now.',
            textVi: 'Khoan, mình nhớ chính xác con số từ buổi họp thứ Sáu. Để mình sửa ngay Slide số 9.',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Are you sure? Because if we quote the wrong price, finance will never forgive us.',
            textVi: 'Bạn chắc không đấy? Báo sai giá là bên tài chính xử tụi mình luôn đó.',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'I’ll double-check with the email thread while you welcome them and walk through the demo.',
            textVi: 'Mình sẽ đối chiếu lại chuỗi email trong lúc bạn chào khách và dẫn phần demo.',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Deal. I’ll keep the intro warm and slow for five minutes so you have breathing room.',
            textVi: 'Chốt kèo. Mình sẽ mở đầu thân thiện và chậm rãi khoảng 5 phút cho bạn thở.',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'Wait—why is the client walking in with TWO extra people we’ve never met?',
            textVi: 'Khoan đã… sao khách lại bước vào cùng HAI người lạ hoắc tụi mình chưa từng gặp vậy?',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Oh no… that woman in the navy blazer is their Regional Director. Nobody told us she was joining!',
            textVi: 'Trời ơi… cô mặc áo vest xanh navy kia là Giám đốc khu vực của họ. Không ai báo trước là cô ấy sẽ tham dự cả!',
          },
        ],
        questions: [
          {
            id: 'q1',
            questionEn: 'How do Leo and Maya plan to fix the missing pricing slide?',
            questionVi: 'Leo và Maya chia nhau xử lý slide báo giá bị thiếu thế nào?',
            options: [
              { id: 'a', textEn: 'Cancel the meeting and reschedule for tomorrow.', textVi: 'Hủy họp để dời sang ngày mai.' },
              {
                id: 'b',
                textEn: 'Maya leads the intro while Leo verifies the numbers from email and updates Slide 9.',
                textVi: 'Maya mở đầu câu giờ còn Leo đối chiếu email và cập nhật Slide 9.',
              },
              { id: 'c', textEn: 'Ask the client to guess the price.', textVi: 'Nhờ khách tự đề xuất giá.' },
            ],
            correctId: 'b',
            explainVi: 'Chuẩn bài teamwork! Maya mở đầu 5 phút để Leo đối chiếu email và chỉnh lại Slide 9.',
            explainEn: 'Great teamwork! Maya handles the opening while Leo checks the email thread and updates Slide 9.',
          },
          {
            id: 'q2',
            questionEn: 'What surprise happens right as the client enters the room?',
            questionVi: 'Bất ngờ nào ập đến ngay khi khách bước vào phòng?',
            options: [
              { id: 'a', textEn: 'The Wi-Fi stops working completely.', textVi: 'Mạng Wi-Fi bị mất hoàn toàn.' },
              {
                id: 'b',
                textEn: 'Their Regional Director unexpectedly joins the meeting.',
                textVi: 'Giám đốc khu vực của khách bất ngờ cùng vào họp.',
              },
              { id: 'c', textEn: 'Alex suddenly walks in feeling better.', textVi: 'Sếp Alex bỗng nhiên khỏe lại và tới họp.' },
            ],
            correctId: 'b',
            explainVi: 'Đúng rồi! Vị Giám đốc khu vực xuất hiện bất ngờ không báo trước.',
            explainEn: 'Exactly! The Regional Director shows up unannounced.',
          },
        ],
        cliffhangerVi: 'Giám đốc khu vực của khách vừa ngồi xuống đã nói thẳng: “Tôi chỉ có đúng 15 phút, bỏ qua phần giới thiệu và cho tôi xem kết quả thực tế!”',
        cliffhangerEn: 'The Regional Director sits down and says: “I only have 15 minutes — skip the intro and show me real results!”',
        nextEpisodeTeaserVi: 'Tập 3: Bị cắt ngang phần mở đầu — Maya xử lý pha hỏi xoáy này ra sao?',
        nextEpisodeTeaserEn: 'Episode 3: Cut short in the first minute — how does Maya handle the tough question?',
      },
      {
        id: 'office-ep-3',
        seasonId: 'office-crisis',
        episodeNumber: 3,
        titleEn: 'Fifteen Minutes Only',
        titleVi: 'Chỉ có đúng 15 phút',
        durationLabel: '~75s',
        cefrLabel: 'A2–B1',
        coverSrc: '/assets/lessons/live.jpg',
        settingVi: '9:18 sáng — Vừa bước ra khỏi phòng họp sau 15 phút căng não với Giám đốc khu vực.',
        settingEn: '9:18 AM — Stepping out of the room right after the intense 15-minute pitch.',
        recapVi: 'Tập trước: Giám đốc khu vực bất ngờ tham gia và chỉ cho 15 phút đi thẳng vào kết quả.',
        recapEn: 'Previously: The Regional Director joined unexpectedly and demanded results in 15 minutes.',
        lines: [
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'Okay, I think I forgot to breathe for fifteen whole minutes. How did we even survive that?',
            textVi: 'Thật sự là 15 phút vừa rồi mình quên thở luôn. Sao tụi mình qua được pha đó hay vậy?',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Honestly, jumping straight to the case study saved us. Did you see her face when you showed the cost savings?',
            textVi: 'Thật ra nhảy thẳng vào ví dụ thực tế đã cứu tụi mình. Bạn có thấy mặt cô ấy lúc bạn chiếu phần tiết kiệm chi phí không?',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'She actually stopped checking her watch and started taking notes! That has to be a good sign.',
            textVi: 'Cô ấy thôi xem đồng hồ mà bắt đầu ghi chép luôn! Chắc chắn là tín hiệu tốt rồi.',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Wait—she asked us to send one extra thing before noon: a realistic rollout schedule for three offices.',
            textVi: 'Khoan — cô ấy dặn gửi thêm một thứ trước 12 giờ trưa: lịch triển khai thực tế cho cả 3 văn phòng.',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'Before noon? That’s in two and a half hours. Let’s grab a quick iced coffee and draft it together.',
            textVi: 'Trước 12 giờ trưa á? Còn 2 tiếng rưỡi nữa thôi. Ra lấy ly cà phê đá rồi hai đứa cùng soạn luôn đi.',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Hold on—look at the lobby. Isn’t that the manager from our biggest competitor walking out of the client’s elevator?',
            textVi: 'Khoan nhìn xuống sảnh kìa. Có phải quản lý của đối thủ lớn nhất bên mình vừa bước ra từ thang máy của khách không?',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'You’re kidding me. They’re pitching right after us!',
            textVi: 'Đùa mình à. Họ thuyết trình ngay sau tụi mình luôn!',
          },
        ],
        questions: [
          {
            id: 'q1',
            questionEn: 'What won the Regional Director’s attention during the short pitch?',
            questionVi: 'Điều gì khiến Giám đốc khu vực chú ý và bắt đầu ghi chép?',
            options: [
              { id: 'a', textEn: 'A long company history presentation.', textVi: 'Phần giới thiệu lịch sử công ty dài dòng.' },
              {
                id: 'b',
                textEn: 'Jumping straight to the real case study and cost savings.',
                textVi: 'Đi thẳng vào ví dụ thực tế và con số tiết kiệm chi phí.',
              },
              { id: 'c', textEn: 'Offering free donuts.', textVi: 'Mời ăn bánh donut.' },
            ],
            correctId: 'b',
            explainVi: 'Chuẩn! Đi thẳng vào case study và hiệu quả chi phí đã ghi điểm ngay.',
            explainEn: 'Right! Going straight to the case study and cost savings hooked her attention.',
          },
          {
            id: 'q2',
            questionEn: 'What new deadline do Leo and Maya have before noon?',
            questionVi: 'Leo và Maya cần gửi gấp tài liệu gì trước 12 giờ trưa?',
            options: [
              { id: 'a', textEn: 'A rollout schedule for three offices.', textVi: 'Lịch triển khai cho 3 văn phòng.' },
              { id: 'b', textEn: 'A new logo design.', textVi: 'Thiết kế logo mới.' },
              { id: 'c', textEn: 'Alex’s doctor’s note.', textVi: 'Giấy khám bệnh của sếp Alex.' },
            ],
            correctId: 'a',
            explainVi: 'Chính xác! Khách cần lịch triển khai thực tế cho cả 3 văn phòng trước 12 giờ trưa.',
            explainEn: 'Correct! She wants a realistic rollout schedule for three offices before noon.',
          },
        ],
        cliffhangerVi: 'Đối thủ lớn nhất vừa bước vào ngay sau lượt của Leo & Maya — và họ nổi tiếng hay hạ giá sốc để giật hợp đồng!',
        cliffhangerEn: 'Their biggest competitor just walked in right after them — famous for slashing prices to steal deals!',
        nextEpisodeTeaserVi: 'Tập 4: 11:45 trưa — Cuộc gọi khẩn từ khách hàng trước khi gửi bảng kế hoạch.',
        nextEpisodeTeaserEn: 'Episode 4: 11:45 AM — An urgent phone call from the client right before the deadline.',
      },
      {
        id: 'office-ep-4',
        seasonId: 'office-crisis',
        episodeNumber: 4,
        titleEn: 'The 11:45 Phone Call',
        titleVi: 'Cuộc gọi lúc 11:45 trưa',
        durationLabel: '~75s',
        cefrLabel: 'A2–B1',
        coverSrc: '/assets/lessons/phone.jpg',
        settingVi: '11:45 trưa — Sắp bấm nút gửi kế hoạch triển khai thì khách gọi thẳng cho Maya.',
        settingEn: '11:45 AM — Seconds before hitting Send, the client calls Maya directly.',
        recapVi: 'Tập trước: Leo & Maya thấy đối thủ vào họp ngay sau mình và phải chạy đua gửi lịch triển khai trước 12h.',
        recapEn: 'Previously: They spotted their rival pitching next and raced to send the rollout plan before noon.',
        lines: [
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Leo, mute your notifications! The client’s operations lead just called me.',
            textVi: 'Leo, tắt tiếng thông báo đi! Trưởng vận hành bên khách vừa gọi cho mình.',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'Already? Did they love the competitor’s cheaper quote?',
            textVi: 'Nhanh vậy á? Họ mê giá rẻ hơn của bên đối thủ rồi hả?',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'Actually, she said the other vendor promised everything in two weeks—and the Director didn’t buy it.',
            textVi: 'Không đâu, cô ấy bảo bên kia hứa làm xong sạch sẽ trong 2 tuần — mà sếp họ thấy ảo quá nên không tin.',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'Ha! Good thing we gave them an honest six-week plan with real training sessions.',
            textVi: 'Haha! May quá tụi mình đưa kế hoạch 6 tuần trung thực kèm lịch đào tạo đàng hoàng.',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'There’s just one catch. They want us to include their Da Nang branch in Phase One, not Phase Two.',
            textVi: 'Chỉ có đúng một điều kiện nhỏ. Họ muốn đưa chi nhánh Đà Nẵng vào ngay Giai đoạn 1 thay vì Giai đoạn 2.',
          },
          {
            speaker: 'B',
            name: 'Leo',
            textEn: 'Hmm, that means someone from our team has to fly out there next Wednesday to run the kickoff.',
            textVi: 'Ừm, vậy nghĩa là thứ Tư tuần sau phải có người bên mình bay ra đó chạy buổi khởi động.',
          },
          {
            speaker: 'A',
            name: 'Maya',
            textEn: 'And guess who just texted me that he’s feeling better and wants to celebrate—before hearing about the Wednesday flight?',
            textVi: 'Và đoán xem ai vừa nhắn tin bảo đã khỏe hơn và đòi ăn mừng — khi còn chưa biết vụ bay thứ Tư?',
          },
        ],
        questions: [
          {
            id: 'q1',
            questionEn: 'Why didn’t the Regional Director trust the competitor?',
            questionVi: 'Vì sao Giám đốc khu vực không tin bên đối thủ?',
            options: [
              { id: 'a', textEn: 'They arrived late to the meeting.', textVi: 'Họ tới họp muộn.' },
              {
                id: 'b',
                textEn: 'Their two-week promise sounded unrealistic.',
                textVi: 'Lời hứa làm xong trong 2 tuần nghe quá ảo, thiếu thực tế.',
              },
              { id: 'c', textEn: 'They didn’t bring slides.', textVi: 'Họ không mang slide.' },
            ],
            correctId: 'b',
            explainVi: 'Quá chuẩn! Kế hoạch trung thực, có lộ trình rõ ràng luôn thắng lời hứa suông.',
            explainEn: 'Exactly! An honest, realistic timeline beat an unrealistic promise.',
          },
          {
            id: 'q2',
            questionEn: 'What new request did the client make?',
            questionVi: 'Khách hàng đưa ra yêu cầu mới nào?',
            options: [
              { id: 'a', textEn: 'Cut the price in half.', textVi: 'Giảm giá một nửa.' },
              {
                id: 'b',
                textEn: 'Move the Da Nang branch into Phase One.',
                textVi: 'Đưa chi nhánh Đà Nẵng lên ngay Giai đoạn 1.',
              },
              { id: 'c', textEn: 'Wait until next year to start.', textVi: 'Đợi sang năm sau mới làm.' },
            ],
            correctId: 'b',
            explainVi: 'Đúng rồi! Đưa Đà Nẵng lên Giai đoạn 1 đồng nghĩa tuần sau phải bay công tác gấp.',
            explainEn: 'Right! Moving Da Nang to Phase One means flying out next Wednesday.',
          },
        ],
        cliffhangerVi: 'Chốt hợp đồng lớn tới nơi rồi, nhưng vé máy bay thứ Tư gần như cháy sạch và khách sạn khu trung tâm đang kín phòng vì có lễ hội!',
        cliffhangerEn: 'The deal is almost signed, but Wednesday flights are nearly sold out and downtown hotels are booked for a festival!',
        nextEpisodeTeaserVi: 'Tập 5: Đêm trước chuyến bay — Vali, vé gấp và cơn bão delay ở sân bay.',
        nextEpisodeTeaserEn: 'Episode 5: Airport rush — last-minute tickets and a sudden gate announcement.',
      },
    ],
  },
  {
    id: 'first-week-abroad',
    titleEn: 'First Week Abroad',
    titleVi: 'Tuần đầu tự lập ở nước ngoài',
    subtitleVi: 'Hành trình dở khóc dở cười của Minh & Chloe — từ sân bay, thuê phòng tới bữa ăn đầu tiên. Nghe cực dễ vào!',
    subtitleEn: 'Minh & Chloe’s funny first week in a new city — airport mix-ups, cafés, and new friends.',
    castLabel: 'Minh & Chloe',
    audienceTagVi: 'Học sinh · Sinh viên · Du lịch',
    audienceTagEn: 'Students · Travel · Daily Life',
    cefrRange: 'A1–A2',
    coverSrc: '/assets/lessons/airport.jpg',
    episodes: [
      {
        id: 'abroad-ep-1',
        seasonId: 'first-week-abroad',
        episodeNumber: 1,
        titleEn: 'The Wrong Suitcase',
        titleVi: 'Chiếc vali giống hệt nhau',
        durationLabel: '~65s',
        cefrLabel: 'A1–A2',
        coverSrc: '/assets/lessons/airport.jpg',
        settingVi: 'Sân bay quốc tế — Minh vừa lấy hành lý xong thì có một bạn nữ chạy đuổi theo gọi giật lại.',
        settingEn: 'International arrivals — Minh grabs his black suitcase, and someone runs after him.',
        lines: [
          {
            speaker: 'A',
            name: 'Chloe',
            textEn: 'Excuse me! Wait a second! I think you have my suitcase!',
            textVi: 'Xin lỗi! Đợi một chút! Mình nghĩ bạn đang kéo nhầm vali của mình đó!',
          },
          {
            speaker: 'B',
            name: 'Minh',
            textEn: 'Oh—sorry! Are you sure? Mine is black with a small sticker on the side.',
            textVi: 'Ồ xin lỗi! Bạn chắc không? Vali mình màu đen có miếng dán nhỏ bên hông mà.',
          },
          {
            speaker: 'A',
            name: 'Chloe',
            textEn: 'Look closely at the tag. That’s a tiny yellow duck—and my name is right here: Chloe.',
            textVi: 'Nhìn kỹ thẻ tên xem. Đây là sticker con vịt vàng nhỏ — còn tên mình ghi ngay đây: Chloe.',
          },
          {
            speaker: 'B',
            name: 'Minh',
            textEn: 'Oh no, I’m so embarrassed! Mine has a green dinosaur sticker. I barely slept on the flight.',
            textVi: 'Trời ơi ngại quá! Của mình là sticker khủng long xanh. Trên máy bay mình gần như không ngủ được.',
          },
          {
            speaker: 'A',
            name: 'Chloe',
            textEn: 'Don’t worry, it happens all the time. Wait—yours is still going around on Belt Four! Let’s grab it.',
            textVi: 'Đừng lo, chuyện này gặp hoài ấy mà. Kìa — vali của bạn vẫn đang chạy vòng vòng trên băng chuyền số 4! Ra lấy thôi.',
          },
          {
            speaker: 'B',
            name: 'Minh',
            textEn: 'Thank you so much! By the way, are you heading to the university dorms too? I saw your welcome folder.',
            textVi: 'Cảm ơn bạn nhiều lắm! À nhân tiện, bạn cũng về ký túc xá trường à? Mình thấy kẹp hồ sơ nhập học của bạn.',
          },
          {
            speaker: 'A',
            name: 'Chloe',
            textEn: 'Yes! We can share a taxi and split the fare. Wait… where is my phone? Did I leave it at the coffee stand?',
            textVi: 'Đúng rồi! Tụi mình đi chung taxi chia tiền cho rẻ. Khoan đã… điện thoại mình đâu rồi? Có khi nào mình để quên ở quầy cà phê không?',
          },
        ],
        questions: [
          {
            id: 'q1',
            questionEn: 'How did Chloe prove the suitcase was hers?',
            questionVi: 'Chloe chứng minh chiếc vali là của mình bằng cách nào?',
            options: [
              { id: 'a', textEn: 'It was bright pink.', textVi: 'Nó màu hồng chói.' },
              {
                id: 'b',
                textEn: 'It had a yellow duck sticker and her name on the tag.',
                textVi: 'Có sticker con vịt vàng và tên Chloe trên thẻ hành lý.',
              },
              { id: 'c', textEn: 'She unlocked it with a key.', textVi: 'Bạn ấy mở khóa bằng chìa.' },
            ],
            correctId: 'b',
            explainVi: 'Chuẩn! Vali Chloe dán vịt vàng, còn vali Minh dán khủng long xanh đang chạy ở băng chuyền 4.',
            explainEn: 'Right! Chloe’s had a yellow duck sticker and her name tag, while Minh’s had a green dinosaur.',
          },
          {
            id: 'q2',
            questionEn: 'What new problem pops up at the very end?',
            questionVi: 'Sự cố mới nào xảy ra ngay cuối tập?',
            options: [
              { id: 'a', textEn: 'There are no taxis outside.', textVi: 'Bên ngoài hết sạch taxi.' },
              {
                id: 'b',
                textEn: 'Chloe can’t find her phone.',
                textVi: 'Chloe không tìm thấy điện thoại của mình.',
              },
              { id: 'c', textEn: 'It starts snowing heavily.', textVi: 'Trời bắt đầu đổ tuyết.' },
            ],
            correctId: 'b',
            explainVi: 'Đúng rồi! Chloe nghi mình bỏ quên điện thoại ở quầy cà phê sân bay.',
            explainEn: 'Correct! Chloe thinks she left her phone at the airport coffee stand.',
          },
        ],
        cliffhangerVi: 'Minh bấm gọi vào máy Chloe — chuông reo lên… nhưng giọng người nghe máy lại là một bác tài xế taxi đang chạy ra khỏi sân bay!',
        cliffhangerEn: 'Minh calls Chloe’s number — it rings… and a taxi driver already leaving the airport picks up!',
        nextEpisodeTeaserVi: 'Tập 2: Giải cứu chiếc điện thoại và chuyến đi đầu tiên vào trung tâm thành phố.',
        nextEpisodeTeaserEn: 'Episode 2: Rescuing the phone and their chaotic first ride downtown.',
      },
      {
        id: 'abroad-ep-2',
        seasonId: 'first-week-abroad',
        episodeNumber: 2,
        titleEn: 'The Kind Taxi Driver',
        titleVi: 'Bác tài xế tốt bụng',
        durationLabel: '~70s',
        cefrLabel: 'A1–A2',
        coverSrc: '/assets/lessons/cafe.jpg',
        settingVi: 'Quán cà phê góc phố — Chờ bác tài mang điện thoại tới và gọi món đầu tiên bằng tiếng Anh.',
        settingEn: 'Corner café — Waiting for the driver to return the phone and ordering their first local drink.',
        recapVi: 'Tập trước: Minh kéo nhầm vali Chloe ở sân bay, rồi cả hai phát hiện điện thoại Chloe đang trên một chiếc taxi.',
        recapEn: 'Previously: Minh grabbed Chloe’s suitcase by mistake, and then Chloe’s phone ended up in a taxi.',
        lines: [
          {
            speaker: 'B',
            name: 'Minh',
            textEn: 'Phew! The driver said he’ll loop back to the corner café in ten minutes. Good thing you answered fast!',
            textVi: 'Phù! Bác tài bảo 10 phút nữa bác quay lại quán cà phê góc phố. May mà gọi kịp!',
          },
          {
            speaker: 'A',
            name: 'Chloe',
            textEn: 'You literally saved my whole week. My dorm key code and campus map are all on that phone.',
            textVi: 'Bạn cứu nguyên tuần đầu của mình luôn ấy. Mã cửa ký túc xá với bản đồ trường đều nằm trong máy đó.',
          },
          {
            speaker: 'B',
            name: 'Minh',
            textEn: 'Let’s sit down and grab something warm while we wait. My treat—for grabbing your suitcase earlier.',
            textVi: 'Ngồi xuống gọi gì ấm ấm uống lúc chờ đi. Mình mời — coi như chuộc lỗi vụ kéo nhầm vali lúc nãy.',
          },
          {
            speaker: 'A',
            name: 'Chloe',
            textEn: 'Haha, deal! I’ll have an oat milk latte with less sugar. What about you?',
            textVi: 'Haha chốt luôn! Mình uống latte sữa yến mạch ít đường nhé. Còn bạn?',
          },
          {
            speaker: 'B',
            name: 'Minh',
            textEn: 'I’ll try a hot chocolate and a croissant. Wait—the barista just asked “for here or to go?”',
            textVi: 'Mình thử sô-cô-la nóng với bánh sừng bò. Khoan — bạn pha chế vừa hỏi “uống tại chỗ hay mang đi?” đúng không?',
          },
          {
            speaker: 'A',
            name: 'Chloe',
            textEn: 'Yep! Just say “for here, please.” You’re doing great already!',
            textVi: 'Đúng rồi! Cứ nói “for here, please” là chuẩn. Bạn phản xạ nhanh ghê đó!',
          },
          {
            speaker: 'B',
            name: 'Minh',
            textEn: 'Awesome! Oh look, the taxi is pulling up outside… wait, why is the driver holding TWO phones?',
            textVi: 'Tuyệt vời! Ơ kìa, xe taxi đang tấp vào trước cửa… khoan đã, sao bác tài lại cầm tới HAI cái điện thoại vậy?',
          },
        ],
        questions: [
          {
            id: 'q1',
            questionEn: 'Why was Chloe so relieved to get her phone back?',
            questionVi: 'Sao Chloe thở phào nhẹ nhõm khi sắp lấy lại được điện thoại?',
            options: [
              { id: 'a', textEn: 'She needed to post photos online.', textVi: 'Bạn ấy cần đăng ảnh.' },
              {
                id: 'b',
                textEn: 'Her dorm key code and campus map were saved on it.',
                textVi: 'Mã khóa ký túc xá và bản đồ trường đều lưu trong máy.',
              },
              { id: 'c', textEn: 'Her flight ticket home was inside.', textVi: 'Vé máy bay về nhà nằm trong đó.' },
            ],
            correctId: 'b',
            explainVi: 'Chuẩn! Mã khóa phòng và bản đồ trường đều nằm trong chiếc điện thoại đó.',
            explainEn: 'Right! Her dorm key code and campus map were all stored on that phone.',
          },
          {
            id: 'q2',
            questionEn: 'What does “for here or to go?” mean at a café?',
            questionVi: 'Câu “for here or to go?” ở quán cà phê có nghĩa là gì?',
            options: [
              { id: 'a', textEn: 'Hot or iced drink.', textVi: 'Đồ nóng hay đồ đá.' },
              { id: 'b', textEn: 'Small or large cup.', textVi: 'Ly nhỏ hay ly lớn.' },
              { id: 'c', textEn: 'Drinking at the café or taking it away.', textVi: 'Uống tại quán hay mang đi.' },
            ],
            correctId: 'c',
            explainVi: 'Quá chuẩn! “For here” là dùng tại quán, “to go” là mang đi — câu siêu hay gặp ngoài đời.',
            explainEn: 'Spot on! “For here” means staying at the café, and “to go” means takeaway.',
          },
        ],
        cliffhangerVi: 'Lấy lại được điện thoại xong, hai đứa hớn hở về tới ký túc xá thì phát hiện… cả hai bị xếp nhầm vào cùng một tầng đang sửa ống nước!',
        cliffhangerEn: 'Phone rescued! They arrive happily at the dorm—only to find their floor’s water pipes are under repair!',
        nextEpisodeTeaserVi: 'Tập 3: Đêm đầu ở ký túc xá và cách hỏi lễ tân đổi phòng cực khéo.',
        nextEpisodeTeaserEn: 'Episode 3: Night one at the dorm and politely asking the front desk for a room change.',
      },
      {
        id: 'abroad-ep-3',
        seasonId: 'first-week-abroad',
        episodeNumber: 3,
        titleEn: 'The Noisy Pipe',
        titleVi: 'Chiếc ống nước biết hát',
        durationLabel: '~70s',
        cefrLabel: 'A1–A2',
        coverSrc: '/assets/lessons/home.jpg',
        settingVi: 'Sảnh ký túc xá buổi tối — Minh & Chloe xuống lễ tân xin đổi sang tầng yên tĩnh hơn.',
        settingEn: 'Dorm lobby in the evening — Minh & Chloe check with the front desk about switching floors.',
        recapVi: 'Tập trước: Lấy lại được điện thoại từ bác tài tốt bụng, nhưng về tới ký túc xá thì tầng đang sửa ống nước.',
        recapEn: 'Previously: They got Chloe’s phone back, only to discover their dorm floor was under repair.',
        lines: [
          {
            speaker: 'A',
            name: 'Chloe',
            textEn: 'Did you hear that loud clanking sound in the hallway? It sounded like a rock band inside the wall!',
            textVi: 'Bạn có nghe tiếng gõ lạch cạch ngoài hành lang không? Nghe như ban nhạc rock chơi trong tường vậy!',
          },
          {
            speaker: 'B',
            name: 'Minh',
            textEn: 'Yeah, there’s no way we can sleep before orientation tomorrow morning. Let’s ask the front desk politely.',
            textVi: 'Ừa, thế này sao ngủ nổi trước buổi định hướng sáng mai. Xuống hỏi lễ tân nhẹ nhàng xem sao.',
          },
          {
            speaker: 'A',
            name: 'Chloe',
            textEn: 'Good idea. Remember to smile and say, “Would it be possible to switch to a quieter floor?”',
            textVi: 'Ý hay đó. Nhớ cười tươi rồi nói: “Would it be possible to switch to a quieter floor?” nha.',
          },
          {
            speaker: 'B',
            name: 'Minh',
            textEn: 'Got it! Actually, the receptionist just waved us over. She said they already noticed the noise.',
            textVi: 'Nhớ rồi! À kìa, chị lễ tân vừa vẫy tụi mình lại. Chị ấy bảo bên quản lý cũng nghe thấy tiếng ồn rồi.',
          },
          {
            speaker: 'A',
            name: 'Chloe',
            textEn: 'No way! She’s upgrading us to the fifth floor with a balcony—for free!',
            textVi: 'Thật không vậy! Chị ấy nâng hạng cho tụi mình lên tầng 5 có ban công — miễn phí luôn!',
          },
          {
            speaker: 'B',
            name: 'Minh',
            textEn: 'Finally, some good luck! Wait… look at the bulletin board behind the desk. Orientation starts at 8 AM sharp, and our names are listed as Group Leaders?!',
            textVi: 'Cuối cùng cũng gặp hên rồi! Khoan… nhìn bảng thông báo sau quầy kìa. Buổi định hướng bắt đầu đúng 8 giờ sáng, mà tên tụi mình lại bị ghi là Trưởng nhóm?!',
          },
        ],
        questions: [
          {
            id: 'q1',
            questionEn: 'What nice surprise did the front desk offer Minh and Chloe?',
            questionVi: 'Lễ tân đã dành bất ngờ dễ thương nào cho Minh và Chloe?',
            options: [
              { id: 'a', textEn: 'Free earplugs only.', textVi: 'Chỉ phát nút bịt tai miễn phí.' },
              {
                id: 'b',
                textEn: 'A free upgrade to a quieter fifth-floor room with a balcony.',
                textVi: 'Nâng hạng miễn phí lên tầng 5 yên tĩnh có ban công.',
              },
              { id: 'c', textEn: 'A refund for the whole month.', textVi: 'Hoàn tiền cả tháng.' },
            ],
            correctId: 'b',
            explainVi: 'Quá hời! Chị lễ tân chủ động nâng hạng miễn phí lên tầng 5 có ban công.',
            explainEn: 'Awesome upgrade! The receptionist moved them to the quiet fifth floor with a balcony for free.',
          },
          {
            id: 'q2',
            questionEn: 'What surprise do they spot on the bulletin board at the end?',
            questionVi: 'Cuối tập họ thấy điều bất ngờ gì trên bảng thông báo?',
            options: [
              { id: 'a', textEn: 'Orientation is canceled.', textVi: 'Buổi định hướng bị hủy.' },
              {
                id: 'b',
                textEn: 'Their names are listed as Group Leaders for 8 AM orientation.',
                textVi: 'Tên cả hai bất ngờ có trong danh sách Trưởng nhóm cho buổi 8h sáng mai.',
              },
              { id: 'c', textEn: 'The cafeteria is closed all week.', textVi: 'Nhà ăn đóng cửa cả tuần.' },
            ],
            correctId: 'b',
            explainVi: 'Haha mới ngày đầu đặt chân tới mà sáng mai đã phải dẫn nhóm 8 giờ sáng rồi!',
            explainEn: 'Day one isn’t even over and they’re already scheduled to lead a group at 8 AM!',
          },
        ],
        cliffhangerVi: '8 giờ sáng mai cả hai phải dẫn 15 sinh viên mới đi tham quan khu trường rộng mênh mông — trong khi chính họ cũng mới tới hôm nay!',
        cliffhangerEn: 'Tomorrow at 8 AM they have to lead 15 new students across a huge campus — when they literally just arrived today!',
        nextEpisodeTeaserVi: 'Tập 4: Dẫn đoàn “đi lạc nhẹ” quanh khuôn viên trường và màn chữa cháy đi vào lòng người.',
        nextEpisodeTeaserEn: 'Episode 4: Leading a campus tour when you don’t know the campus yet!',
      },
    ],
  },
];

const STORY_PROGRESS_KEY = 'escapeless_story_episodes_v1';

export function loadCompletedStoryEpisodes(): string[] {
  try {
    const raw = window.localStorage.getItem(STORY_PROGRESS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markStoryEpisodeCompleted(episodeId: string): string[] {
  const existing = loadCompletedStoryEpisodes();
  if (existing.includes(episodeId)) return existing;
  const next = [...existing, episodeId];
  try {
    window.localStorage.setItem(STORY_PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}
