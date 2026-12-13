const icons={
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
swap:'M3 7h17l-4-4M21 17H4l4 4M3 7l4 4M21 17l-4-4',
paper:'M6 2h8l5 5v15H5V2h1 M14 2v6h5 M9 12h6M9 16h5',
calendar:'M4 5H20V21H4Z M8 3v4 M16 3v4 M4 10H20 M9 15l2 2 4-4',
medal:'M18 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M8 14 6 22l6-3 6 3-2-8',
heart:'M12 21 4 13C-3 5 7 0 12 7 17 0 27 5 20 13Z',
chat:'M3 4h18v13H10l-6 4V4 M8 9h8M8 13h5',
right:'M9 6l6 6-6 6',left:'M15 6l-6 6 6 6',arrow:'M3 12h17m-6-6 6 6-6 6',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',book:'M12 6Q7 2 2 4v15q6-2 10 2 4-4 10-2V4Q17 2 12 6v15'}
function icon(name,size=22){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'}
function campus(){
 let block=(x,y,w,h,n,r)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="#c77751"/><path d="M-7 0H${w+7}l-13-16H6Z" fill="#1e5053"/><path d="M-6 2H${w+6}M0 ${h-6}H${w}" stroke="#ffe3b5" stroke-width="5"/>${Array.from({length:n*r},(_,i)=>`<g transform="translate(${(i%n+.5)*w/n-5} ${Math.floor(i/n)*(h-14)/r+11})"><rect width="11" height="17" fill="#ffe5b9"/><rect x="1" y="2" width="9" height="14" fill="#335960"/><path d="M5 2v14M1 7h9" stroke="#ffdbab"/></g>`).join('')}</g>`
 let tree=(x,y,s,color)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v-60" stroke="#254748" stroke-width="5"/><path d="M0-97C-13-94-25-49-21-31Q-19-11 0-13Q22-12 21-38C21-60 9-97 0-97" fill="${color}"/><path d="M0-5V-72M0-35l-12-20M0-44l11-17" fill="none" stroke="#143f40" opacity=".4" stroke-width="2"/></g>`
 return `<svg class="campus" viewBox="0 0 610 330" aria-hidden="true">
 <circle cx="442" cy="131" r="84" fill="#ffcf85"/>
 <g fill="#fff" opacity=".66"><path d="M261 83q8-9 28-9a28 28 0 0 1 52-4q23-6 33 13Z"/><path d="M451 116q7-9 31-10a26 26 0 0 1 49-6q28-2 40 16Z"/></g>
 <path d="M35 239Q125 207 178 168T278 149T422 174Q466 150 527 137T610 99V330H35Z" fill="#acd4c9"/>
 <path d="M18 258Q120 190 201 203T376 178T486 193Q538 156 610 154V330H18Z" fill="#79b7a7"/>
 <path d="M173 122q11-5 19 5 4-12 18-12M207 96q8-3 14 4 3-8 12-9M538 56q7-1 12 5 3-7 12-8" stroke="#34615f" stroke-width="2.6" fill="none"/>
 ${tree(217,258,1,'#4a8f7b')}${tree(550,247,1.3,'#478a78')}${block(220,191,318,84,15,3)}${block(278,159,205,108,9,3)}
 <path d="M343 197V112L379 84 415 112V197" fill="#b85f3e"/>
 <path d="M330 115L379 74 428 115H416L379 88 342 115Z" fill="#214749"/><path d="M379 80V45" stroke="#295559" stroke-width="3"/><path d="M379 46q20 8 32 0v17q-13 8-32 0Z" fill="#da6340"/>
 <circle cx="379" cy="127" r="18" fill="#fff0c8" stroke="#894833" stroke-width="3"/><path d="M379 115V127L388 132" stroke="#214749" stroke-width="3" fill="none"/>
 <path d="M312 183L379 149 446 183Z" fill="#ffe8bd" stroke="#285157" stroke-width="6"/><rect x="321" y="186" width="116" height="77" fill="#824937"/>
 <path d="M362 263v-42a17 17 0 0 1 34 0v42Z" fill="#203e42"/>${[325,342,404,421].map(x=>`<path d="M${x} 186h12v75h-12Z" fill="#ffe7be"/>`).join('')}
 <path d="M316 261H441L457 277H302Z" fill="#f1c69b"/><path d="M311 267H447M306 273H452" stroke="#c5916c" stroke-width="2"/>
 ${[120,151,181,204,254,284,475,503,542,577,605].map((x,i)=>tree(x,282+i%3*4,[.55,.82,1.1,.75,1.04,.62,.73,1,1.12,1.48,1.08][i],['#246656','#348572','#155a53'][i%3])).join('')}
 <path d="M0 330Q97 267 176 268T373 282L430 279Q519 276 610 239V330Z" fill="#468d74"/><path d="M357 277C371 295 211 301 208 330H374C307 301 447 300 408 277Z" fill="#f8d496"/>
 <path d="M15 330Q50 308 107 302T204 313L164 330M405 330Q445 287 501 293Q575 241 610 267V330Z" fill="#15564f"/>
 </svg>`
}
