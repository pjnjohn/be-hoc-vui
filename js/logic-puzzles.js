'use strict';
/* 🧩 TH3 (bản 332): 20 câu đố hình kiểu tư duy máy tính, nằm trong ngân hàng Khoa học lớp 2–5. Lời CHỜ DUYỆT.
   Bốn ý: sắp hàng theo luật, mã hoá bằng hình, đường đi ngắn nhất, cây gia phả và suy luận. */
const LOGIC_PUZZLES = {
  2:[
    ['🔴🔵🔵🔴🔵🔵🔴❓ Hình nào tiếp theo?|🔴🔵🔵🔴🔵🔵🔴❓ What comes next?','🔵',['🔴','⚫','⚪']],
    ['🍎🍌🍇🍎🍌🍇🍎❓ Quả nào tiếp theo?|🍎🍌🍇🍎🍌🍇🍎❓ What comes next?','🍌',['🍎','🍇','🍉']],
    ['⭐ → ⭐⭐ → ⭐⭐⭐ → ❓ Nhóm tiếp theo có mấy ngôi sao?|⭐ → ⭐⭐ → ⭐⭐⭐ → ❓ How many stars come next?','4',['2','3','6']],
    ['🍎 là chữ A, 🍌 là chữ B, 🍇 là chữ C. 🍌🍎 là gì?|🍎 means A, 🍌 means B, 🍇 means C. What is 🍌🍎?','BA',['AB','CA','BC']],
    ['🐘 nặng hơn 🐷. 🐷 nặng hơn 🐰. Con nào nhẹ nhất?|🐘 is heavier than 🐷. 🐷 is heavier than 🐰. Which is the lightest?','🐰',['🐘','🐷','Nặng bằng nhau|All the same']]],
  3:[
    ['🐸🐸🦆🐸🐸🐸🦆🐸🐸🐸🐸❓ Con nào tiếp theo?|🐸🐸🦆🐸🐸🐸🦆🐸🐸🐸🐸❓ Who comes next?','🦆',['🐸','🐰','🐟']],
    ['⭐ là chữ M, 🌙 là chữ E, ☀️ là chữ O. ⭐🌙☀️ là gì?|⭐ means M, 🌙 means E, ☀️ means O. What is ⭐🌙☀️?','MEO',['MOE','EOM','OEM']],
    ['Từ nhà tới trường: đi qua 🌳 hết 7 ô, đi qua 🏪 hết 5 ô, đi qua ⛲ hết 6 ô. Đường nào ngắn nhất?|From home to school: past 🌳 is 7 squares, past 🏪 is 5, past ⛲ is 6. Which way is shortest?','Qua 🏪|Past 🏪',['Qua 🌳|Past 🌳','Qua ⛲|Past ⛲','Bằng nhau|All the same']],
    ['Thỏ Bông là mẹ của Thỏ Nâu. Thỏ Nâu là mẹ của Thỏ Con. Thỏ Bông là gì của Thỏ Con?|Fluffy is Brownie\'s mum. Brownie is Baby Bunny\'s mum. Who is Fluffy to Baby Bunny?','Bà|Grandmother',['Mẹ|Mother','Chị|Sister','Cô|Aunt']],
    ['Ba bạn xếp hàng. An đứng trước Bình. Chi đứng sau Bình. Ai đứng giữa?|Three children queue. An is in front of Binh. Chi is behind Binh. Who is in the middle?','Bình|Binh',['An','Chi','Không biết được|We cannot tell']]],
  4:[
    ['Mỗi chữ được thay bằng chữ đứng ngay sau nó: A → B, B → C, C → D, D → E. BAD viết thành gì?|Each letter becomes the next one: A → B, B → C, C → D, D → E. How is BAD written?','CBE',['ABC','CBD','BCE']],
    ['Lưới có 3 hàng, 3 cột. Rô-bốt ở góc dưới bên trái, mỗi bước sang phải hoặc lên một ô. Tới góc trên bên phải cần mấy bước?|A grid has 3 rows and 3 columns. From the bottom left, each step goes one square right or up. How many steps to the top right?','4',['2','3','6']],
    ['Vện là bố của Đốm và Mực. Đốm và Mực là gì của nhau?|Rex is the father of Spot and Inky. What are Spot and Inky to each other?','Anh chị em|Siblings',['Bố con|Father and child','Ông cháu|Grandfather and grandchild','Không có họ|Not related']],
    ['Lan, Minh, Hà nuôi mèo, cá, chim, mỗi bạn một con. Minh nuôi cá. Lan không nuôi mèo. Hà nuôi con gì?|Lan, Minh and Ha have a cat, a fish and a bird, one each. Minh has the fish. Lan does not have the cat. What does Ha have?','🐱 Mèo|🐱 The cat',['🐟 Cá|🐟 The fish','🐦 Chim|🐦 The bird','Không biết được|We cannot tell']],
    ['Máy chỉ nhận thứ vừa màu đỏ vừa là quả. Thứ nào vào được máy?|The machine only takes things that are red AND a fruit. Which one goes in?','🍎',['🚒','🍌','🥦']]],
  5:[
    ['Ba đèn có giá trị 4, 2, 1 từ trái sang phải. Cộng các đèn sáng 💡, bỏ qua đèn tắt ⚫. 💡⚫💡 là số mấy?|Three lamps are worth 4, 2, 1 from left to right. Add the lit ones 💡 and skip the dark ones ⚫. What number is 💡⚫💡?','5',['3','6','7']],
    ['Lưới có 2 hàng, 3 cột. Từ góc dưới bên trái tới góc trên bên phải, mỗi bước sang phải hoặc lên. Có mấy cách đi?|A grid has 2 rows and 3 columns. From bottom left to top right, each step goes right or up. How many ways are there?','3',['2','4','6']],
    ['Mèo Mun có 2 con. Mỗi con lại có 3 con. Mèo Mun có mấy cháu?|Cat Mun has 2 kittens. Each of them grows up and has 3 kittens. How many grandkittens does Mun have?','6',['3','5','8']],
    ['Có ba thẻ xếp 3, 1, 2. Mỗi lần đổi chỗ hai thẻ bất kì. Cần ít nhất mấy lần để thành 1, 2, 3?|Three cards show 3, 1, 2. Each move swaps any two cards. What is the fewest moves to get 1, 2, 3?','2',['1','3','4']],
    ['Lò nướng mỗi lượt được 2 bánh, mỗi lượt 10 phút. Nướng 3 bánh cần ít nhất bao nhiêu phút?|An oven bakes 2 cakes at a time and takes 10 minutes. What is the shortest time to bake 3 cakes?','20 phút|20 minutes',['10 phút|10 minutes','15 phút|15 minutes','30 phút|30 minutes']]]
};
for(const g of [2,3,4,5]) SCI[g].push(bank('Câu đố hình|Picture puzzles', LOGIC_PUZZLES[g]));
