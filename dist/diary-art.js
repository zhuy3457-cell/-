// Inline artwork also works in the single-file edition.
const diaryCat = `<svg viewBox="0 0 64 60" fill="none" stroke="#394c66" stroke-linejoin="round" stroke-linecap="round" stroke-width="3" aria-hidden="true">
  <path d="M7 26Q4 2 12 6L25 15Q33 13 40 15L52 6Q59 3 57 26C68 46 49 54 32 54S-3 46 7 26Z" fill="#fffaf0"/>
  <path d="M10 24L10 9L24 18Q18 23 10 24" fill="#f5b67a" stroke="none"/>
  <path d="M42 17L54 9L54 25Q46 25 42 17" fill="#9ab5d9" stroke="none"/>
  <path d="M20 31v3m24-3v3m-17 3q2 5 5 0 3 5 5 0" stroke-width="3.5"/>
  <path d="M12 39h5m30 0h5" stroke="#f2a299" stroke-width="4"/>
  <path d="M14 48q10-2 18 3 9-5 18-3v9q-9-2-18 1-9-3-18-1Z" fill="#80acf0" stroke-width="2.2"/>
</svg>`;

const diaryArt = `<svg class="diary-art" viewBox="0 0 495 264" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
  <defs>
    <path id="sky-star" d="M0-13Q2-2 11 0Q2 2 0 13Q-2 2-11 0Q-2-2 0-13Z" fill="#ffcf64" stroke="#926841" stroke-width="1.6"/>
    <g id="daisy">
      <path d="M0-6C-11-25-25-8-10-3C-28 1-15 19-5 8C-5 27 15 18 9 5C26 10 24-12 8-7C15-23-6-26 0-6Z" fill="#fffdf3" stroke="#57707d" stroke-width="1.8"/>
      <circle r="6" fill="#ffcf64" stroke="#966f45" stroke-width="1.6"/>
    </g>
    <pattern id="gingham" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="#fff7df"/><path d="M3 0v12M0 3h12" stroke="#f7bf58" stroke-width="6" opacity=".44"/>
    </pattern>
  </defs>
  <g fill="#fff" opacity=".76">
    <path d="M21 131q-2-12 16-14c-1-24 30-30 38-8q27-9 33 16q21-1 21 11H26Z"/>
    <path d="M342 71q0-10 16-10c-2-17 19-25 30-13q8-34 41-25 17 4 18 25 26-5 29 16 18 0 22 14H342Z"/>
  </g>
  <g stroke="#739aca" stroke-width="2" stroke-dasharray="4 7">
    <path d="M-6 92C30 100 80 88 72 65C63 42 38 64 66 75Q88 86 115 55"/>
    <path d="M348 130q26 1 36-36"/>
  </g>
  <g stroke="#49668d" stroke-width="2.3">
    <path d="M95 38L172 15 132 69 122 49Z" fill="#fffef9"/>
    <path d="M122 49l50-34-47 26-30-3M123 49l-7 19 16-9" fill="#9ebeee"/>
  </g>
  <use href="#sky-star" x="65" y="161"/><use href="#sky-star" x="297" y="34"/>
  <use href="#sky-star" x="450" y="114"/><use href="#sky-star" transform="translate(81 26) scale(.7)"/>
  <path d="M330 65c-22-6-16-24-5-15 6-14 22-3 5 15Z" fill="#ffa9a1" stroke="#935d64" stroke-width="2"/>
  <ellipse cx="266" cy="233" rx="197" ry="14" fill="#84acc8" opacity=".26"/>
  <g stroke="#3e5671" stroke-width="3.1">
    <!-- A stack of two books and a ribbon bookmark. -->
    <g transform="rotate(4 390 220)">
      <path d="M338 206H453q14 0 14 12t-14 12H333Z" fill="#80b6b2"/>
      <path d="M342 211h112q-4 6 0 14H340Z" fill="#fffaf0" stroke-width="2"/>
      <path d="M385 212v25l9-7 8 6v-24" fill="#ffac91" stroke-width="2.2"/>
    </g>
    <path d="M326 182h114q10 1 10 11t-9 11H323" fill="#fec36c"/>
    <path d="M328 187h111q-3 6 0 12H327" fill="#fffaf0" stroke-width="1.9"/>
    <path d="M367 156q-13-18-5-32c8-14 24-3 16 11-6 11-4 18 1 22" fill="#fff3d4"/>
    <path d="M377 175q-9-44 14-66c22-20 32 6 11 22q-12 9-12 37" fill="#93bb91"/>
    <path d="M386 154q10-30 45-24c17 4 1 26-32 29" fill="#b4d696"/>
    <path d="M358 153h62l-7 29h-46Z" fill="#fbaba6"/>
    <path d="M356 149h66v9h-66Z" fill="#ffe5d4"/>
    <use href="#daisy" transform="translate(396 104) rotate(15) scale(.86)"/>
    <!-- The reading companion. -->
    <path d="M163 212Q142 185 175 153q57-48 126-5 30 14 40 54L292 222Z" fill="#fffbef"/>
    <path d="M186 154L193 194M280 158l19 42" stroke="#ab987d" stroke-width="2"/>
    <path d="M170 92Q157 36 172 35q9-4 47 25 21-4 48 1 31-23 41-18 9 4 5 53c35 54-13 79-78 78-66-1-102-35-65-82Z" fill="#fffaf0" stroke-width="3.8"/>
    <path d="M172 91q-10-49 0-53 5-3 44 24-10 23-44 29Z" fill="#f7b574" stroke="none"/>
    <path d="M272 62q31-22 36-16 6 8 2 50-36-8-38-34Z" fill="#859fbc" stroke="none"/>
    <path d="M177 76l-2-24 22 16Zm112-6 15-12-1 22Z" fill="#ffb5ac" stroke="none"/>
    <path d="M179 103q-9 0-19 6m22 4-16 7m136-10 22-5m-24 15 17 4" stroke-width="2.4"/>
    <g fill="#34495e" stroke="none"><ellipse cx="209" cy="110" rx="5.3" ry="7"/><ellipse cx="270" cy="112" rx="5.3" ry="7"/></g>
    <path d="M233 120q5 7 9 0 4 8 10 0" stroke-width="3"/>
    <path d="M238 115h7l-4 4Z" fill="#bd766a" stroke="#bd766a" stroke-width="1.4"/>
    <g fill="#ffb2a2" opacity=".8" stroke="none"><ellipse cx="191" cy="125" rx="12" ry="6"/><ellipse cx="287" cy="127" rx="12" ry="6"/></g>
    <path d="M224 157q-23-17-26-6t6 21l22-6q22 20 25 8t-3-20Z" fill="#80ace6"/>
    <circle cx="225" cy="162" r="7" fill="#ffdb83" stroke-width="2.5"/>
    <!-- Open notebook. -->
    <path d="M139 187l-29 40q67 10 136 8 66 5 125-6l-21-39Z" fill="#80a6e0"/>
    <path d="M147 183l-28 39 112 8 14 5 11-5 104-5-21-41" fill="#fff0cd" stroke-width="2"/>
    <path d="M246 196q-41-21-99-17l-25 38q80-1 123 13 39-13 110-10l-16-42q-49 0-93 18Z" fill="#fffef7"/>
    <path d="M246 196l-1 34" stroke-width="2"/>
    <path d="M146 199q39 0 83 12m-90-4q46 0 89 11m32-12q30-11 72-12m-72 20q41-12 75-12" stroke="#b1c7d9" stroke-width="2.2"/>
    <path d="M266 224l19-3 3 19-10-5-10 8Z" fill="#ff9689" stroke-width="2"/>
    <path d="M283 178q21-15 37 6 10 17-8 17h-27q-17-7-2-23Z" fill="#fffaf0"/>
    <path d="M295 195v5m10-5v5" stroke-width="2"/>
    <g transform="rotate(-33 170 162)">
      <rect x="162" y="111" width="16" height="91" rx="4" fill="#ffcc66"/>
      <path d="M162 198l8 19 8-19Z" fill="#ffe2b3"/>
      <path d="M167 211h6l-3 6Z" fill="#354e61" stroke-width="1.4"/>
      <path d="M162 127h16v-12q-1-7-8-7t-8 7Z" fill="#ff9994"/>
      <path d="M162 128h16v7h-16Z" fill="#fff9da" stroke-width="2"/>
      <path d="M166 140v55" stroke="#fff0b3" stroke-width="2"/>
    </g>
    <path d="M164 171q15-12 28 0 14 12 3 24-17 10-33-4-9-10 2-20Z" fill="#fffaf0"/>
    <path d="M162 181l4 4m2-9 5 5" stroke-width="2"/>
  </g>
  <g transform="rotate(-9 99 210)" stroke="#405770" stroke-width="2.5">
    <path d="M69 204h46v24H69Z" fill="url(#gingham)"/><ellipse cx="92" cy="204" rx="23" ry="8" fill="#ffdc93"/>
    <ellipse cx="92" cy="204" rx="12" ry="4" fill="#fff"/>
    <path d="M70 226q21 12 45 0v-20q-16 11-45 0Z" fill="url(#gingham)"/>
  </g>
  <use href="#daisy" transform="translate(69 222) rotate(-12) scale(.83)"/>
  <use href="#daisy" transform="translate(430 232) rotate(35) scale(.55)"/>
</svg>`;
