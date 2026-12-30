function HangingTee() {
    return (
        <svg className="hanging-tee" viewBox="0 0 460 434" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="tee-light" x1="0" x2="1" y1="0" y2=".2">
                    <stop stopColor="#fff" stopOpacity=".2" />
                    <stop offset=".29" stopColor="#fff" stopOpacity=".02" />
                    <stop offset=".6" stopColor="#fff" stopOpacity=".11" />
                    <stop offset="1" stopColor="#351b16" stopOpacity=".2" />
                </linearGradient>
                <linearGradient id="tee-wood" x2="0" y2="1">
                    <stop stopColor="#dfad79" />
                    <stop offset="1" stopColor="#935c35" />
                </linearGradient>
                <pattern id="tee-knit" width="3" height="3" patternUnits="userSpaceOnUse">
                    <path d="M1 0v3" stroke="white" strokeOpacity=".08" />
                </pattern>
                <path id="tee-cut" d="M178 99 116 121Q104 125 96 137L39 210Q67 234 111 249L132 218Q131 277 118 366Q228 390 342 366Q330 280 328 218L349 249Q393 234 421 210L364 137Q356 125 344 121L282 99Q232 116 178 99Z" />
                <path id="tee-spark" d="M0 -19Q2 -2 14 0Q2 2 0 19Q-2 2 -14 0Q-2 -2 0 -19" />
            </defs>
            <circle cx="230" cy="221" r="183" fill="currentColor" opacity=".1" />
            <circle cx="230" cy="221" r="193" stroke="currentColor" strokeDasharray="4 6" opacity=".32" />
            <g fill="currentColor">
                <use href="#tee-spark" x="75" y="99" />
                <use href="#tee-spark" transform="translate(99 76) scale(.52)" />
                <use href="#tee-spark" transform="translate(390 331) scale(.8)" />
            </g>
            <g className="hanging-tee__garment">
                {/* Curved wire hook and wooden hanger */}
                <path d="M211 44a19 19 0 1 1 30 16q-11 6-11 16v12" stroke="#544941" strokeWidth="5" strokeLinecap="round" />
                <path d="M211 43a19 19 0 1 1 30 16q-11 6-11 16" stroke="#fff" opacity=".58" strokeWidth="1.6" />
                <path d="M113 132Q198 96 214 82Q230 70 246 82Q262 96 347 132L340 147Q230 97 120 147Z" fill="url(#tee-wood)" stroke="#945a32" />
                <path d="M165 112 214 86Q230 76 246 86L295 112" stroke="#ffe1bf" strokeWidth="2" opacity=".55" />

                <use href="#tee-cut" fill="currentColor" />
                <use href="#tee-cut" fill="url(#tee-light)" />
                <use href="#tee-cut" fill="url(#tee-knit)" />
                <use href="#tee-cut" stroke="#30160f" strokeOpacity=".22" strokeLinejoin="round" strokeWidth="1.5" />

                {/* Fold shadows and topstitching */}
                <g fill="#30160f" opacity=".14">
                    <path d="M132 218 111 249Q129 202 113 146Q141 207 143 268L134 241 130 270Z" />
                    <path d="M328 218 349 249Q322 184 350 135Q315 185 307 289L324 238 314 331 334 312Z" />
                    <path d="M118 366 150 252 136 355 170 310 149 372ZM342 366 303 307 322 370Z" />
                </g>
                <path d="M143 368Q176 296 152 184Q195 302 167 371ZM245 375Q256 314 240 263Q270 326 264 376Z" fill="white" opacity=".08" />
                <g stroke="#351d18" strokeOpacity=".26" strokeWidth="1.5">
                    <path d="M109 125Q138 163 132 218M351 125Q322 163 328 218" />
                    <path d="M48 199Q76 223 118 238M412 199Q384 223 342 238M120 354Q230 377 340 354" />
                    <path d="M45 203Q73 227 115 242M415 203Q387 227 345 242M120 358Q230 381 340 358" strokeDasharray="3 2" />
                </g>

                {/* Ribbed neck, label and pocket */}
                <path d="M178 99Q230 114 282 99C275 164 185 164 178 99Z" fill="#30150b" opacity=".42" />
                <path d="M215 109h30v17q-15 4-30 0Z" fill="#fff7e8" />
                <text x="230" y="123" textAnchor="middle" fontFamily="Georgia,serif" fontSize="13" fill="#633b28">V</text>
                <path d="M174 101C184 170 276 170 286 101" stroke="currentColor" strokeWidth="13" />
                <path d="M174 101C184 170 276 170 286 101" stroke="#fff" strokeOpacity=".22" strokeWidth="12" strokeDasharray="1 2" />
                <path d="M167 103C179 180 281 180 293 103" stroke="#341610" opacity=".28" strokeDasharray="2 2" />
                <path d="M245 189h59v54l-29 12-30-12Z" fill="#30160f" fillOpacity=".055" stroke="#30160f" strokeOpacity=".28" />
                <path d="M248 192h53v49l-26 11-27-11ZM245 198h59" stroke="#fff" strokeOpacity=".36" strokeDasharray="2 2" />
                <text x="275" y="231" textAnchor="middle" fontFamily="Georgia,serif" fontSize="27" fill="#fff7e8">V</text>
            </g>
        </svg>
    );
}

export default HangingTee;
