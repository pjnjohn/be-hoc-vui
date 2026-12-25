'use strict';
/* =========================================================
   🧼 BÉ SẠCH SẼ – hình chính vẽ bằng SVG (bản 235, SS1)
   Emoji trên iPad là ảnh ~160 điểm ảnh, vẽ to thì nhoè → hình to (cún, xe, bé, bàn tay, giày, bát, người lớn) vẽ phẳng bằng SVG,
   màu pastel, viền mềm. Mỗi hình viewBox 0 0 100 100; cỡ theo font-size của .mg-deco (svg rộng 1.15em).
   ========================================================= */
const CL_ART = (()=>{
  const S=(body, vb)=>`<svg class="cl-svg" viewBox="${vb||'0 0 100 100'}" aria-hidden="true">${body}</svg>`;
  const LINE='stroke="#7a5f55" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  return {
    /* GN3 (bản 331): gấu nằm trên giường, vẽ kín khung 4:3. Lớp bb-1…bb-5 trên khung cảnh bật từng phần: đồ ngủ, chăn, tắt đèn */
    bed: S(`<rect y="-30" width="133" height="130" fill="#dfe9f5"/><rect y="82" width="133" height="18" fill="#e8d6c0"/>
      <g class="bb-win"><rect x="104" y="8" width="22" height="26" rx="3" fill="#8fa9d6" ${LINE}/><path d="M118 13 a8 8 0 1 0 3 13 a9 9 0 0 1 -3 -13" fill="#fff3c4"/></g>
      <rect x="24" y="14" width="84" height="52" rx="12" fill="#cfa883" ${LINE}/><rect x="20" y="56" width="92" height="36" rx="8" fill="#fbf7f0" ${LINE}/>
      <ellipse cx="66" cy="45" rx="34" ry="14" fill="#fff" ${LINE}/>
      <rect class="bb-table" x="4" y="66" width="13" height="22" rx="2" fill="#cfa883" ${LINE}/><g class="bb-lamp"><circle class="bb-glow" cx="10.5" cy="52" r="15" fill="#ffe9a3" opacity=".65"/><path d="M10.5 66 v-10" ${LINE}/><path d="M4 57 L7 45 h7 L17 57 Z" fill="#ffd98a" ${LINE}/></g>
      <g class="bb-body"><ellipse cx="66" cy="72" rx="19" ry="18" fill="#b98a63" ${LINE}/><ellipse cx="66" cy="74" rx="11" ry="11" fill="#ecd2b0"/>
        <g class="bb-pj"><path d="M47 73 C47 60 55 55 66 55 C77 55 85 60 85 73 C85 86 77 90 66 90 C55 90 47 86 47 73 Z" fill="#9fc9e8" ${LINE}/><path d="M66 56 v33" stroke="#6f9fc4" stroke-width="1.6"/><circle cx="66" cy="64" r="1.7" fill="#fff"/><circle cx="66" cy="72" r="1.7" fill="#fff"/><circle cx="66" cy="80" r="1.7" fill="#fff"/></g>
        <ellipse cx="47" cy="68" rx="6" ry="10" fill="#b98a63" ${LINE}/><ellipse class="bb-arm" cx="85" cy="68" rx="6" ry="10" fill="#b98a63" ${LINE}/></g>
      <circle cx="51" cy="25" r="7" fill="#b98a63" ${LINE}/><circle cx="81" cy="25" r="7" fill="#b98a63" ${LINE}/><circle cx="51" cy="25" r="3.4" fill="#ecd2b0"/><circle cx="81" cy="25" r="3.4" fill="#ecd2b0"/>
      <circle cx="66" cy="38" r="18" fill="#b98a63" ${LINE}/><ellipse cx="66" cy="45" rx="10" ry="8" fill="#ecd2b0"/><ellipse cx="66" cy="41" rx="3.2" ry="2.3" fill="#4a3630"/>
      <g class="bb-open"><circle cx="58" cy="35" r="2.4" fill="#3d3340"/><circle cx="74" cy="35" r="2.4" fill="#3d3340"/><path d="M60 46 q6 6.5 12 0 Z" fill="#fff" stroke="#7a5f55" stroke-width="1.6" stroke-linejoin="round"/></g>
      <g class="bb-shut" fill="none" stroke="#3d3340" stroke-width="1.8" stroke-linecap="round"><path d="M55 35 q3 3 6 0"/><path d="M71 35 q3 3 6 0"/><path d="M62 47 q4 2.6 8 0"/></g>
      <g class="bb-blanket"><path d="M18 64 q48 -9 96 0 V94 H18 Z" fill="#f3b8c6" ${LINE}/><path d="M18 64 q48 -9 96 0 v7 q-48 -9 -96 0 Z" fill="#fde6ec" ${LINE}/><circle cx="40" cy="82" r="3" fill="#fde6ec"/><circle cx="66" cy="80" r="3" fill="#fde6ec"/><circle cx="92" cy="82" r="3" fill="#fde6ec"/></g>
      <rect class="bb-dark" y="-30" width="133" height="130" fill="#0d1230"/>`, '0 0 133 100'),
    dog: S(`<ellipse cx="50" cy="90" rx="30" ry="5" fill="rgba(60,60,80,.12)"/>
      <path d="M26 88 C22 66 30 52 50 52 C70 52 78 66 74 88 Z" fill="#ecc89c" ${LINE}/>
      <ellipse cx="50" cy="74" rx="13" ry="12" fill="#f8e3c6"/>
      <path d="M30 88 q4 -8 10 0 M60 88 q6 -8 10 0" fill="#ecc89c" ${LINE}/>
      <circle cx="50" cy="36" r="22" fill="#ecc89c" ${LINE}/>
      <path d="M29 24 C18 26 16 46 24 52 C30 50 32 38 31 28 Z" fill="#b98a5e" ${LINE}/>
      <path d="M71 24 C82 26 84 46 76 52 C70 50 68 38 69 28 Z" fill="#b98a5e" ${LINE}/>
      <ellipse cx="50" cy="45" rx="11" ry="8" fill="#f8e3c6"/>
      <circle cx="41" cy="34" r="3.2" fill="#3d3340"/><circle cx="59" cy="34" r="3.2" fill="#3d3340"/>
      <circle cx="42" cy="33" r="1" fill="#fff"/><circle cx="60" cy="33" r="1" fill="#fff"/>
      <ellipse cx="50" cy="42" rx="4.2" ry="3" fill="#3d3340"/>
      <path d="M45 47 q5 4 10 0" fill="none" ${LINE}/>
      <path d="M48 49 q2 6 4 0" fill="#f19aa6"/>
      <circle cx="35" cy="42" r="3" fill="#f6b6a8" opacity=".6"/><circle cx="65" cy="42" r="3" fill="#f6b6a8" opacity=".6"/>
      <path d="M36 56 q14 6 28 0" fill="none" stroke="#7fb3d5" stroke-width="4" stroke-linecap="round"/>`),
    car: S(`<ellipse cx="50" cy="86" rx="42" ry="5" fill="rgba(60,60,80,.14)"/>
      <path d="M10 72 C10 60 16 56 26 55 L34 40 C36 36 40 34 45 34 L64 34 C70 34 74 37 77 42 L83 55 C90 57 94 62 94 72 Z" fill="#8ec5e8" ${LINE}/>
      <path d="M37 54 L42 41 C43 39 45 38 47 38 L55 38 L55 54 Z" fill="#e8f4fb" ${LINE}/>
      <path d="M60 54 L60 38 L64 38 C67 38 69 39 71 42 L77 54 Z" fill="#e8f4fb" ${LINE}/>
      <rect x="10" y="64" width="84" height="8" rx="4" fill="#79b2d6"/>
      <circle cx="88" cy="62" r="3" fill="#fff3b0" ${LINE}/>
      <circle cx="28" cy="74" r="10" fill="#4a4a5a" ${LINE}/><circle cx="28" cy="74" r="4" fill="#cfd4dc"/>
      <circle cx="76" cy="74" r="10" fill="#4a4a5a" ${LINE}/><circle cx="76" cy="74" r="4" fill="#cfd4dc"/>`),
    kid: S(`<path d="M20 100 C20 78 32 68 50 68 C68 68 80 78 80 100 Z" fill="#f6d2b4" ${LINE}/>
      <circle cx="50" cy="42" r="24" fill="#f6d2b4" ${LINE}/>
      <path d="M26 40 C26 22 38 16 50 16 C64 16 76 24 74 40 C68 32 60 28 50 30 C42 30 32 34 26 40 Z" fill="#6b4a3a" ${LINE}/>
      <circle cx="41" cy="44" r="3" fill="#3d3340"/><circle cx="59" cy="44" r="3" fill="#3d3340"/>
      <path d="M43 54 q7 6 14 0" fill="none" ${LINE}/>
      <circle cx="35" cy="51" r="3.4" fill="#f4a9a0" opacity=".6"/><circle cx="65" cy="51" r="3.4" fill="#f4a9a0" opacity=".6"/>`),
    hand: S(`<path d="M30 92 C26 80 24 66 26 52 L22 34 C21 29 28 27 30 32 L35 48 L34 20 C34 14 42 14 42 20 L43 44 L46 14 C46 8 54 8 54 14 L53 44 L58 18 C59 12 67 13 66 19 L62 48 L70 36 C73 31 80 34 77 40 L66 64 C62 76 60 86 58 92 Z" fill="#f3c9a8" ${LINE}/>
      <path d="M38 70 q8 4 16 0" fill="none" stroke="#e0aa88" stroke-width="2" stroke-linecap="round"/>`),
    shoe: S(`<path d="M8 70 C8 56 14 46 26 44 L40 42 C46 50 56 54 66 54 C80 54 92 60 92 72 L92 76 L8 76 Z" fill="#f29b9b" ${LINE}/>
      <rect x="6" y="74" width="88" height="10" rx="5" fill="#fbf7f0" ${LINE}/>
      <path d="M44 50 l6 -6 M51 53 l6 -6 M58 55 l6 -6" stroke="#fbf7f0" stroke-width="3" stroke-linecap="round"/>
      <circle cx="22" cy="58" r="3" fill="#fbf7f0"/>`),
    bowl: S(`<ellipse cx="50" cy="38" rx="42" ry="10" fill="#c9ebe2" ${LINE}/>
      <path d="M8 38 C10 66 28 80 50 80 C72 80 90 66 92 38 C86 44 70 48 50 48 C30 48 14 44 8 38 Z" fill="#9fd3c7" ${LINE}/>
      <path d="M36 84 h28" stroke="#7a5f55" stroke-width="4" stroke-linecap="round"/>`),
    cup: S(`<path d="M22 24 L78 24 L72 86 C71 90 68 92 64 92 L36 92 C32 92 29 90 28 86 Z" fill="#f6b27a" ${LINE}/>
      <path d="M77 38 C92 38 92 66 74 66" fill="none" stroke="#7a5f55" stroke-width="7" stroke-linecap="round"/>
      <path d="M77 38 C92 38 92 66 74 66" fill="none" stroke="#f6b27a" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="50" cy="24" rx="28" ry="6" fill="#fde2c8" ${LINE}/>`),
    spoon: S(`<ellipse cx="30" cy="30" rx="16" ry="20" transform="rotate(-40 30 30)" fill="#a9c1e8" ${LINE}/>
      <path d="M40 42 L86 88" stroke="#7a5f55" stroke-width="10" stroke-linecap="round"/><path d="M40 42 L86 88" stroke="#a9c1e8" stroke-width="5" stroke-linecap="round"/>`),
    /* người lớn đứng cạnh (tắm cho bé, rửa xe) – hình nhỏ ở góc */
    adult: S(`<path d="M34 98 L36 66 L64 66 L66 98 Z" fill="#7b8fb0" ${LINE}/>
      <path d="M28 70 C28 48 36 40 50 40 C64 40 72 48 72 70 Z" fill="#a7c7e7" ${LINE}/>
      <circle cx="50" cy="24" r="14" fill="#f2c9a7" ${LINE}/>
      <path d="M36 22 C36 10 44 8 50 8 C58 8 66 12 64 24 C60 18 54 16 50 17 C44 17 40 19 36 22 Z" fill="#4e3a32" ${LINE}/>
      <circle cx="45" cy="25" r="1.8" fill="#3d3340"/><circle cx="55" cy="25" r="1.8" fill="#3d3340"/>
      <path d="M46 31 q4 3 8 0" fill="none" ${LINE}/>
      <path d="M30 52 C22 58 22 66 26 70" fill="none" stroke="#a7c7e7" stroke-width="7" stroke-linecap="round"/>`),
  };
})();
