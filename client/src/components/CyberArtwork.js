import React from 'react'

// Original, print-style illustrations: shared ink, offset silhouettes, and signal colors.
// Decorative artwork stays out of the accessibility tree; adjacent copy names each item.
export default function CyberArtwork({ kind = 'brand', className, ...props }) {
  const ink = 'var(--art-ink, #242129)'
  const lime = 'var(--art-lime, #c0f75b)'
  const purple = 'var(--art-lavender, #bca4f1)'
  const paper = 'var(--art-paper, #fffaf0)'
  const drawings = {
    brand: <>
      <path d="M6 6H90V60L48 92 6 60Z" fill={ink} strokeWidth="5"/>
      <path d="M12 12H84V57L48 84 12 57Z" fill={lime} stroke="none"/>
      <path d="M12 56H84V57L48 84 12 57Z" fill={purple} stroke="none"/>
      <path d="M27 21H40V38H59L69 48V64H56V50H40V64H27Z" fill={ink} stroke="none"/>
      <path d="M63 17V33M55 25H71" strokeWidth="5"/>
    </>,
    bank: <><circle cx="48" cy="48" r="40" fill={purple}/><path d="m20 40 29-19 29 19v7H20Z" fill={ink}/><path d="m18 36 29-19 29 19v7H18Z" fill={paper}/><path d="M25 47h10v24H25zm18 0h10v24H43zm18 0h10v24H61Z" fill={paper}/><path d="M18 73h59v9H18Z" fill={lime}/><circle cx="48" cy="32" r="4" fill={ink}/></>,
    refundCall: <>
      <g transform="rotate(-10 40 49)">
        <rect x="21" y="15" width="45" height="73" rx="8" fill={ink}/>
        <rect x="17" y="10" width="45" height="73" rx="8" fill={paper}/>
        <path d="M31 14h17l-2 4H33Z" fill={ink}/>
        <path d="M23 23h33v45H23Z" fill={lime}/>
        <path d="M29 32l6-2 4 8-4 3q2 6 9 9l3-5 8 4-2 7c-11 4-28-13-24-24Z" fill={paper}/>
        <path d="M33 76h13" strokeLinecap="round"/>
      </g>
      <circle cx="70" cy="64" r="19" fill={ink}/>
      <circle cx="67" cy="60" r="19" fill={paper}/>
      <path d="M59 50h16m-16 6h16m-13-6c12 0 12 12 0 12h-2l12 10" strokeWidth="3"/>
      <path d="M69 15q9 5 10 15M73 7q14 7 15 22M5 34l7 4M4 48l7-1" strokeWidth="3" strokeLinecap="round"/>
    </>,
    secondSignal: <>
      <rect x="13" y="29" width="59" height="48" fill={ink}/>
      <rect x="9" y="24" width="59" height="48" fill={paper}/>
      <path d="M9 24h59v12H9Z" fill={purple}/>
      <path d="M16 30h7m-7 17h37m-37 10h24" strokeWidth="3"/>
      <path d="m63 64 19 19 7-7-19-19" fill={purple}/>
      <circle cx="61" cy="54" r="19" fill={lime}/>
      <path d="m51 54 7 7 13-14" strokeWidth="4"/>
      <path d="m71 21 8-9m-1 17 11-2" strokeWidth="3"/>
    </>,
    privatePost: <>
      <g transform="rotate(-8 43 45)">
        <rect x="14" y="20" width="61" height="64" fill={ink}/>
        <rect x="10" y="15" width="61" height="64" fill={paper}/>
        <path d="M17 23h47v30H17Z" fill={purple}/>
        <circle cx="52" cy="32" r="5" fill={lime}/>
        <path d="M17 53l15-18 10 11 7-6 15 13Z" fill={lime}/>
        <path d="M18 61h29m-29 9h19" strokeWidth="4"/>
      </g>
      <path d="M51 52h36v13q0 14-18 24-18-10-18-24Z" fill={ink}/>
      <path d="M48 48h36v13q0 14-18 24-18-10-18-24Z" fill={purple}/>
      <rect x="55" y="58" width="22" height="13" rx="2" fill={ink}/>
      <path d="M59 59v-4a7 7 0 0 1 14 0v4" strokeWidth="3"/>
      <path d="M66 63v4" stroke={lime} strokeWidth="3"/>
      <path d="M73 16l6-9m1 17 10-4" strokeWidth="3"/>
    </>,
    arcade: <><path d="M21 39h54l12 39-13 7-17-18H42L26 85l-13-7Z" fill={ink}/><path d="M17 33h54l12 39-13 7-17-18H38L22 79l-13-7Z" fill={paper}/><path d="M29 42v18m-9-9h18" stroke={ink} strokeWidth="5"/><circle cx="61" cy="46" r="5" fill={purple}/><circle cx="70" cy="58" r="5" fill={lime}/><path d="M45 32V17h17V9" fill="none" stroke={ink}/><path d="m76 17 6-6m-1 16h8" stroke={ink}/></>,
    phishing: <><path d="M13 43h64v39H13Z" fill={ink}/><path d="M9 38h64v39H9Z" fill={paper}/><path d="m9 38 32 24 32-24" fill={purple}/><path d="M69 8v38c0 13-18 13-18 0v-8l-7 8" fill="none" stroke={ink} strokeWidth="5"/><circle cx="83" cy="24" r="9" fill={lime}/><path d="m17 66 10-8" stroke={ink}/></>,
    link: <><path d="M13 18h73v60H13Z" fill={ink}/><path d="M8 12h73v60H8Z" fill={paper}/><path d="M8 12h73v16H8Z" fill={purple}/><path d="M16 20h3m5 0h3m5 0h3" stroke={ink}/><path d="m28 48 9-9c11-10 23 4 13 14l-5 5m-8-9-6 6c-10 10 3 23 13 13l10-10" fill="none" stroke={ink} strokeWidth="5"/><path d="m68 60 15 19-12-1-5 11-5-3 5-11-10-4Z" fill={lime}/></>,
    arrest: <><path d="M20 25h29v49H20Z" fill={ink}/><path d="M15 19h29v49H15Z" fill={purple}/><path d="M23 25h13" stroke={ink}/><circle cx="54" cy="60" r="16" fill={paper}/><circle cx="79" cy="37" r="12" fill={lime}/><path d="m64 48 7-5" stroke={ink} strokeWidth="6"/><circle cx="54" cy="60" r="9" fill={purple}/><circle cx="79" cy="37" r="6" fill={paper}/><path d="m58 16 8 8m9-15v10" stroke={ink}/></>,
    job: <><path d="M16 35h69v46H16Z" fill={ink}/><path d="M11 29h69v46H11Z" fill={purple}/><path d="M32 29V17h24v12M11 46h69" fill="none" stroke={ink}/><path d="M37 42h16v11H37Z" fill={lime}/><path d="m70 60 18 24H53Z" fill={paper}/><path d="M70 67v7m0 3v2" stroke={ink}/></>,
    identity: <><path d="M19 16h58v70H19Z" fill={ink}/><path d="M13 10h58v70H13Z" fill={paper}/><path d="M13 10h58v14H13Z" fill={purple}/><circle cx="33" cy="41" r="8" fill={purple}/><path d="M21 64v-9c0-10 24-10 24 0v9Z" fill={lime}/><path d="M52 36h10m-10 9h10m-10 9h10" stroke={ink}/><path d="m60 65 12-5 12 5v11L72 87 60 76Z" fill={lime}/><path d="m67 73 4 4 7-9" fill="none" stroke={ink}/></>,
    payment: <><path d="M15 25h71v47H15Z" fill={ink}/><path d="M9 19h71v47H9Z" fill={purple}/><path d="M9 31h71v12H9Z" fill={ink}/><path d="M18 54h14" stroke={paper}/><circle cx="67" cy="68" r="19" fill={lime}/><path d="M59 58h16m-16 6h16m-13-6c12 0 12 9 0 9l12 12" fill="none" stroke={ink}/></>,
    deepfake: <><path d="M19 17h60v64H19Z" fill={purple}/><path d="M49 17h30v64H49Z" fill={lime}/><path d="M49 17v64" stroke={ink} strokeDasharray="4 4"/><path d="M28 37h12m18 0h12m-38 23 8 4m17 0 9-9" fill="none" stroke={ink} strokeWidth="5"/><path d="M8 26V8h18m44 0h18v18M8 70v18h18m44 0h18V70" fill="none" stroke={ink}/></>,
    trophy: <><path d="M33 17h38v20c0 19-38 19-38 0Z" fill={ink}/><path d="M27 11h38v20c0 19-38 19-38 0Z" fill={lime}/><path d="M27 17H13v11c0 12 14 14 20 14m32-25h14v11c0 12-14 14-20 14M46 48v22" fill="none" stroke={ink}/><path d="M27 72h39v12H27Z" fill={purple}/><path d="m46 19 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill={purple}/></>,
  }
  return <svg data-cyber-artwork={kind} viewBox="0 0 96 96" fill="none" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" className={className} aria-hidden="true" focusable="false" {...props}>{drawings[kind] || drawings.brand}</svg>
}
