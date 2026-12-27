/* ===== 屋台の料理：具がそろうと、皿ごと料理の絵に変わる ===== */
const FD=(()=>{const L='stroke="#3A1A12" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"',
  // うつわ：b=外側の色 r=ふちの色 s=中の色
  bowl=(b,r,s,deco='')=>`<path d="M2.500 16c0 13 7.500 20.500 17.500 20.500S37.500 29 37.500 16z" fill="${b}" ${L}/>${deco}<path d="M13 36h14v2.500H13z" fill="${b}" ${L}/><ellipse cx="20" cy="16" rx="17.500" ry="10" fill="${r}" ${L}/><ellipse cx="20" cy="16.300" rx="15" ry="8.200" fill="${s}"/>`,
  zig='<path d="M7 27l3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3" fill="none" stroke="#FFE9B0" stroke-width="1.500"/>',dots='<g fill="#fff" opacity=".85"><circle cx="9" cy="27" r="1.300"/><circle cx="15" cy="31" r="1.300"/><circle cx="21" cy="28.500" r="1.300"/><circle cx="27" cy="31" r="1.300"/><circle cx="32" cy="26" r="1.300"/></g>',
  plate=(c='#fff',r='#3A5BB8')=>`<ellipse cx="20" cy="24" rx="18" ry="11.500" fill="${c}" stroke="${r}" stroke-width="2.200"/><ellipse cx="20" cy="24" rx="13" ry="7.800" fill="rgba(60,90,180,.1)"/>`,
  men='<g fill="none" stroke="#F9E08A" stroke-width="1.900" stroke-linecap="round"><path d="M7 17c5-5 9 3 14-1s8-1 12 1M8 14c5-4 8 2 12-1s8-1 12 0M8.500 20c5-3 8 2 12-.5s7 0 11-.5M12 11.500c4-2 7 1 10-.5s5 0 7 .5M12 22.500c4-2 9 1 15-.5"/></g><g fill="none" stroke="#D9A93A" stroke-width=".7"><path d="M8 15.500c5-4 8 2 13-1s8-1 12 1M10 19c5-3 8 2 12-.5s7 0 9-.5"/></g>',
  rice='<path d="M5.500 16C6 9 11 4.500 20 4.500S34 9 34.500 16c0 4.500-6.500 7.500-14.500 7.500S5.500 20.500 5.500 16z" fill="#fff" stroke="#C9CEDD" stroke-width="1"/><path d="M10 13l1.500-1M14 8.500l1.800-.3M26 8l1.500.8M30 13l1 1.300M12 18l1.600.6M27 18.500l1.600-.7" stroke="#C9CEDD" stroke-width="1.100" stroke-linecap="round"/>',
  negi=l=>l.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.900" fill="#5CB85A" stroke="#2F7A3A" stroke-width=".8"/><circle cx="${x}" cy="${y}" r=".7" fill="#EAFBE0"/>`).join(''),
  niku=l=>l.map(([x,y,a,k=1])=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M-6-2.500C-3-4.500 4-4 6.500-2c1 2 0 4-2 4.500-4 .8-8 .6-10-.5-1.500-1-1.700-3.400-.5-4.500z" fill="#A4532A" ${L}/><path d="M-3.500-1.800c2.500-1 5-.8 7 0" fill="none" stroke="#F0C9A0" stroke-width="1.300" stroke-linecap="round"/></g>`).join(''),
  tama=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="5.200" ry="4.300" fill="#fff" ${L}/><circle cx=".3" r="2.500" fill="#FF9A1F" stroke="#D9701A" stroke-width=".7"/><circle cx="-.4" cy="-.8" r=".7" fill="#FFE3B0"/></g>`,
  daikon=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-6 0v3.200c0 2 2.700 3.400 6 3.400s6-1.400 6-3.400V0z" fill="#C98A3E" ${L}/><ellipse rx="6" ry="3.600" fill="#EDBE78" ${L}/><path d="M-2.500 0h5M0-1.500v3" stroke="#B8772E" stroke-width="1"/></g>`,
  tofu=(x,y,k=1,g=0)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-6-1.500 0-4.500l6 3L0 1.500z" fill="${g?'#FFF2DC':'#fff'}" ${L}/><path d="M-6-1.500v5L0 6.500v-5zM6-1.500v5L0 6.500v-5z" fill="${g?'#E9CFA6':'#EFE8D8'}" ${L}/></g>`,
  ebi=(x,y,a=0,k=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M6.500-3.500C1.500-7-6-3.500-5.500 2.500-5 6 0 6.500 2.500 4.500-.5 4-1.500 2.500-1 .8 0-1.800 3.500-2 6.500-.6z" fill="#F4714F" ${L}/><path d="M1.500-4.600-.3-1.800M-3-2.600-1.300 0M-5.200 1.200l3.200.3" stroke="#FFE0D0" stroke-width="1.100"/><path d="M2.500 4.500l3.500 2.700.3-3.300z" fill="#D9502F" ${L}/><circle cx="4.600" cy="-2.500" r=".8" fill="#101935"/></g>`,
  yu=(x=20,y=0)=>`<path transform="translate(0 ${y})" d="M${x-6} 5c-2-1.800 1.500-2.600 0-4.500M${x} 4c-2-1.800 1.500-2.600 0-3.800M${x+6} 5c-2-1.800 1.500-2.600 0-4.500" fill="none" stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity=".85"/>`,
  pot=`<path d="M1 18h38v3H1z" fill="#6B3A26" ${L}/>`+bowl('#8F5530','#B5734A','#E0A24E');
  const T1=f=>(...a)=>f(...a).replaceAll('stroke-width="1.6"',`stroke-width="${(1.5/(a[f===ebi?3:2]||1)).toFixed(2)}"`),tm=T1(tama),dk=T1(daikon),tf=T1(tofu),eb=T1(ebi);
  return[
    bowl('#2B4A9E','#EAF0FF','#E2A94F',dots)+men+negi([[16,14],[21,18],[25,13],[13,19],[29,17]])+yu(),
    bowl('#C8321F','#FFF1DC','#B9641F',zig)+men+niku([[13,12,-14],[14,18.500,8]])+negi([[24,12],[28,15],[25,19],[21,15],[30,11.500]])+yu(24),
    bowl('#4A6A3A','#E8F0D8','#EBC476')+dk(13.500,14,1.080)+tm(27,16,1.250)+yu(),
    pot+dk(11.500,13.500,.95)+tm(28.500,14,1.050)+tf(20.500,17.500,.95,1)+yu(),
    bowl('#24508F','#F2E3C0','#C98A3E',zig)+rice+niku([[13,14,-18],[21,9.500,6],[27,14.500,16],[19,17.500,-4],[14,9.500,-24,.8]]),
    bowl('#2E7A4C','#EAF7E4','#C98A3E',dots)+rice+negi([[9,14],[11,18],[15,20.500],[20,21.300],[25,20.500],[29.500,18],[31,14],[12,10],[28,10]])+tm(20,12,1.650),
    plate()+niku([[11,21,-28,1.050],[17,17.500,-12,1.050],[24.500,17.500,10,1.050],[30,21.500,26,1.050],[20,24.500,0,1.150]])+negi([[13,28],[18,30],[24,29.500],[28,27]])+yu(20,7),
    bowl('#5A4636','#D8C3A8','#8A4A20')+tf(12.500,13,1.050)+tf(27.500,13.500,1.050)+niku([[20,16.500,-6,1.050],[20,10.500,10,.9]])+yu(),
    bowl('#7A2E4E','#FBE3EC','#C98A3E',dots)+rice+niku([[12,13,-20,1.050],[14,18.500,-4]])+tf(27,12.500,1.050)+yu(),
    bowl('#D9861A','#FFF3D6','#D9893A',zig)+men+tm(14,14,1.250)+tm(26,16,1.250)+yu(),
    bowl('#B8402A','#FFEBD6','#C98A3E',zig)+rice+eb(13,12.500,-8,1.250)+eb(27,13.500,6,1.250),
    bowl('#1F6E86','#E2F7FB','#DDB257',dots)+men+eb(13,13,-6,1.150)+eb(26.500,17,8,1.050)+negi([[21,11.500],[26,10.500],[19,19.500],[30,12.500],[15,20.500]])+yu(),
    `<path d="M3 27h34l-3 8H6z" fill="#8F5530" ${L}/><ellipse cx="20" cy="22.500" rx="18" ry="10.500" fill="#23262F" ${L}/><ellipse cx="20" cy="22" rx="15" ry="8" fill="#3B404D"/>`+niku([[12,20,-14,1.100],[16,25,6,1.050]])+eb(27,20,4,1.200)+negi([[21,16.500],[22,21.500],[24,27],[31,25.500]])+yu(20,7),
    plate('#fff','#C8321F')+`<path d="M6 24c3-6 25-7 28 0 1 6-28 8-28 0z" fill="#D9502F" opacity=".75"/>`+tf(13,22,1.150)+tf(24,26,1)+eb(27.500,17.500,4,1.150)+yu(15,7)]})();
const RDI=Object.fromEntries(YR.map((r,i)=>[[...r[1]].sort().join(''),i]));
const dishOf=it=>it&&it[0]==='='?RDI[[...it.slice(1)].sort().join('')]:undefined;
const FDi=(i,w=40)=>`<svg viewBox="0 0 40 40" width="${w}" height="${w}" aria-hidden="true">${FD[i]}</svg>`;
