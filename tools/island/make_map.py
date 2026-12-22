#!/usr/bin/env python3
"""冬的岛屿 · 底图生成器（2026-11-05 第三批小家时画的大图，1600 × 1100）。

    python3 tools/island/make_map.py          # 重新生成 _includes/island-map.html

为什么用脚本：岛上有几十棵松树、橄榄树、仙人掌、羊，一棵棵手写坐标太累，也不好改。
这里每个区域一段，改哪一块就改哪一段，跑一下就重画。树的位置用固定的随机种子撒，所以每次结果一样。
颜色写死（这张图当一幅画，不随「换个心情」变）。房子不画在这里，由岛图页按 _data/island.yml 叠上去。

区域（跟 _data/island.yml 的 region、写小家时的 zone 对应）：
  北边的雪山与雪原（Five & Six 在山顶）· 西北的松林 · 东北的英格兰高地 · 西边的红岩荒原 · 西南的海滩（Leonard）
  中间的小镇和住宅区 · 南边夏天的河（Trent 的拖车、水上乐园、球场）· 河口（Rob 的 El Rancho）
  东边的沙滩和悬崖（Zaphod 的飞船）· 东南的地中海海岸
"""
import random
from pathlib import Path

W, H = 1600, 1100
OUT = Path(__file__).resolve().parents[2] / "_includes" / "island-map.html"

import yaml
_ISLE = yaml.safe_load((OUT.parents[1]/"_data/island.yml").read_text(encoding="utf-8"))
HOMES={r['id']:(r['x']*16,r['y']*11) for r in _ISLE['residents'] if not r.get('draft')}

COAST="""M210 135Q245 118 290 123C347 105 352 66 414 66Q458 61 508 80
C574 101 606 51 673 53Q724 55 755 35Q812 2 871 36T962 49Q1029 29 1090 66Q1127 82 1168 76
C1264 56 1279 119 1344 138Q1416 149 1429 212Q1432 234 1451 251L1470 277L1463 307Q1455 335 1481 372L1478 412L1496 443L1487 473
Q1483 523 1507 548Q1514 569 1488 592T1478 634Q1506 679 1488 715L1468 743L1453 751Q1434 762 1450 785L1446 821L1410 853L1375 862Q1347 879 1370 910L1357 947
Q1329 980 1300 985Q1265 993 1247 1015L1197 1025Q1146 1010 1110 1026Q1074 1043 1019 1045Q968 1053 905 1043Q867 1036 827 1052Q782 1069 700 1043Q665 1021 619 1036Q555 1051 507 1019
Q487 1008 437 1010Q355 1023 312 955Q291 927 241 920Q201 911 187 872Q167 855 153 855C116 842 124 807 137 782Q155 756 125 729L95 687Q84 654 104 615L113 582L91 537
L98 510L121 475L101 417L120 370Q99 335 131 291Q154 264 147 239Q143 175 210 135Z"""
RIVER="M685 269Q648 314 649 360C648 412 713 430 690 485C665 548 628 600 645 692C658 766 684 782 749 850C795 899 835 954 856 1042"

def use(name,x,y,k=1,color=None):
    col=f' color="{color}"' if color else ''
    return f'<use href="#wi-{name}" transform="translate({x:g} {y:g}) scale({k:.2f})"{col}/>'

def defs(a):
    a(f'<defs><path id="wi-shore" d="{COAST}"/><clipPath id="wi-in"><use href="#wi-shore"/></clipPath>')
    for name,colors in [('ocean',['#85b7d4','#a6dce3','#60b3c8']),('grass',['#e7f2fb','#dfeacc','#f4eaca','#c7dfad','#e7dfad']),('lake',['#639ead','#95d8d7','#d6eef0'])]:
        a(f'<linearGradient id="wi-{name}" x2="0" y2="1">')
        for j,c in enumerate(colors):a(f'<stop offset="{j/(len(colors)-1)}" stop-color="{c}"/>')
        a('</linearGradient>')
    a("""<linearGradient id="wi-twilight" x2=".15" y2="1"><stop stop-color="#132753" stop-opacity=".84"/><stop offset=".64" stop-color="#23335d" stop-opacity=".68"/><stop offset="1" stop-color="#123253" stop-opacity=".76"/></linearGradient>
<radialGradient id="wi-amber"><stop stop-color="#fff1a5"/><stop offset=".26" stop-color="#ffc364" stop-opacity=".67"/><stop offset="1" stop-color="#ffac59" stop-opacity="0"/></radialGradient>
<radialGradient id="wi-haze"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="isle-wc-soft" x="-8%" y="-10%" width="116%" height="120%"><feGaussianBlur stdDeviation="3"/></filter>
<pattern id="wi-paper" width="140" height="140" patternUnits="userSpaceOnUse"><rect width="140" height="140" filter="url(#wi-fibre)"/></pattern>
<filter id="wi-fibre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".46" numOctaves="3" seed="7" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
<pattern id="wi-stone" width="20" height="10" patternUnits="userSpaceOnUse"><path d="M1 1H9V4H1ZM11 1H19V4H11ZM6 6H14V9H6ZM0 6H4V9H0M16 6H20V9H16" fill="#b58f69" opacity=".21"/></pattern>
<g id="wi-fir"><ellipse rx="12" ry="3.4" cx="2" fill="#345861" opacity=".18"/><path d="M0 0V-13" stroke="#7f6450" stroke-width="3"/>
<path d="M0 -39L-8 -24L-5 -25L-11 -14L-6 -15L-14 -5Q-2 -1 13 -6L7 -15L11 -14L5 -25L8 -24Z" fill="currentColor" stroke="#315f62" stroke-width=".8"/>
<path d="M0 -38L-8 -24L-4 -26L-11 -14L-5 -16L-13 -5L-6 -7L0 -13L-3 -13L1 -22L-2 -22Z" fill="#d7ecb2" opacity=".44"/><path d="M-6 -24L0 -27L6 -24M-9 -15L-2 -18L3 -16" stroke="#e8f3d9" opacity=".55" fill="none"/></g>
<g id="wi-frost"><use href="#wi-fir"/><path d="M0 -40L-8 -25L-3 -27L1 -25L4 -27L8 -24ZM-5 -23L-11 -15L-4 -17L0 -15L5 -18L10 -15L6 -21L1 -19Z M-7 -12L-14 -5L-5 -8L1 -6L6 -10L13 -6L8 -13L2 -10Z" fill="#f9ffff"/></g>
<g id="wi-oak"><ellipse rx="14" ry="4" cx="2" fill="#50643c" opacity=".19"/>
<path d="M0 0L-1 -13M-1 -6L-9 -14M0 -5L8 -12" fill="none" stroke="#86624b" stroke-width="3"/>
<path d="M-1 -10Q-9 -6 -12 -12Q-21 -15 -14 -24Q-15 -32 -7 -31Q0 -41 8 -32Q15 -32 14 -24Q23 -13 11 -12Q7 -7 -1 -10Z" fill="currentColor" stroke="#56785c"/>
<path d="M-15 -19Q-17 -25 -12 -25Q-12 -31 -6 -30Q2 -40 9 -29Q2 -30 2 -25Q-6 -26 -7 -20Z" fill="#fff1a8" opacity=".56"/>
<path d="M-11 -15l4 -1M-8 -26l3 -2M6 -20l4 -2" stroke="#f4eda9" stroke-width="2"/></g>
<g id="wi-poplar"><path d="M0 0v-10" stroke="#795b43" stroke-width="3"/><path d="M0 -5Q-14 -4 -4 -36Q0 -53 5 -31Q13 -7 0 -5" fill="currentColor" stroke="#517764"/><path d="M0 -40Q-5 -28 -4 -12" stroke="#d5dd94" stroke-width="2" fill="none"/></g>
<g id="wi-palm"><path d="M-3 0Q5 -18 0 -32" stroke="#94613b" stroke-width="5" fill="none"/><path d="M-4 -2Q4 -18 -1 -31" stroke="#e5b67b" stroke-width="2.4" stroke-dasharray="3 1" fill="none"/><path d="M0 -30Q-10 -54 -21 -40Q-9 -41 0 -30Q-18 -41 -24 -25Q-15 -32 0 -30Q-17 -31 -14 -14Q-10 -24 0 -30Q14 -26 14 -14Q19 -27 0 -30Q11 -37 24 -27Q21 -42 0 -30Q7 -44 18 -43Q3 -51 0 -30" fill="#63a97d" stroke="#387769" stroke-width="1.4"/><circle cy="-29" r="3.6" fill="#bd8142"/></g>
<g id="wi-cactus"><path d="M0 0V-24M0 -8Q-9 -8 -9 -13V-17M1 -12Q8 -12 8 -18V-20" fill="none" stroke="#4e886c" stroke-width="6"/><path d="M-1 -2V-24M-4 -9L-9 -12V-16M5 -14L8 -17V-19" fill="none" stroke="#b7cd7a" stroke-width="2"/><circle cx="1" cy="-26" r="3" fill="#ef7057"/></g>
<g id="wi-bloom"><path d="M-5 -4L-2 0M0 0L1 -6M4 0L7 -3" fill="none" stroke="#66965d" stroke-width="1.5"/><circle cx="-5" cy="-5" r="2.5" fill="currentColor"/><circle cx="2" cy="-7" r="2.2" fill="#fffbe1"/><circle cx="7" cy="-3" r="1.8" fill="#f6aa43"/></g>
<g id="wi-fleece"><path d="M-4 0v-4M4 0v-4" stroke="#695d51" stroke-width="2"/><path d="M-7 -3Q-12 -7 -7 -10Q-5 -14 -2 -12Q3 -16 5 -11Q11 -10 7 -5Q4 -1 -7 -3" fill="#fffdf4" stroke="#9a9482"/><ellipse cx="7" cy="-7" rx="3" ry="4" fill="#625a51"/></g>
<g id="wi-surf"><path d="M-17 1q4 3 9 -1t9 0t9 -1M-5 6h15m4 -6h4" stroke="#f6ffff" opacity=".79" fill="none" stroke-width="1.8"/></g>
<g id="wi-boat"><use href="#wi-surf" y="4"/><path d="M-19 -7H20L13 1H-12Z" stroke="#365871" stroke-width="1.2" fill="currentColor"/><path d="M-16 -10L1 -36V-10ZM4 -30L17 -10H4Z" fill="#fffced" stroke="#729ba3"/><path d="M1 -10V-41L-9 -38L1 -35" stroke="#365871" fill="#d85c4b"/></g>
<g id="wi-gull"><path d="M-10 -4Q-4 -6 0 0Q2 -6 10 -6" stroke="#476989" stroke-width="1.8" fill="none"/></g>
<g id="wi-star"><path d="M0 -7Q1 -1 6 0Q1 1 0 7Q-1 1 -6 0Q-1 -1 0 -7" fill="#fff7cc"/></g>
<g id="wi-lamp"><path d="M0 0V-20M-3 0H3M-4 -20H4L2 -13H-2Z" stroke="#34495e" fill="#ffe09a" stroke-width="1.6"/><path d="M-5 -20L0 -25L5 -20" fill="#34495e"/></g>
<g id="wi-post"><path d="M-5 0V-17Q0 -23 5 -17V0Z" fill="#ce5344" stroke="#803939"/><path d="M-6 -16H6M-3 -13H3M-5 -1H5" stroke="#523f39" stroke-width="2"/><path d="M-3 -10H3V-6H-3Z" fill="#fff3ce"/></g>
<g id="wi-auto"><path d="M-18 -3V-11L-12 -12L-6 -19H6L12 -12L19 -10V-3Z" fill="currentColor" stroke="#38526a" stroke-width="1.4"/><path d="M-10 -12L-5 -17H-1V-12ZM1 -12V-17H5L9 -12Z" fill="#e3f9ff"/><path d="M-16 -8H15" stroke="#f8ead0"/><circle cx="-11" cy="-3" r="4" fill="#34495e"/><circle cx="11" cy="-3" r="4" fill="#34495e"/></g>
<g id="wi-horse"><path d="M-13 -9Q-22 -19 -19 0M-11 -11L-14 0M-7 -10L-5 0M6 -12L4 0M9 -10L12 0" fill="none" stroke="#6c5242" stroke-width="2.8"/><path d="M-12 -6Q-20 -20 1 -15L7 -24L6 -29L11 -24L14 -28V-23L22 -16L19 -13L12 -16L9 -8Q4 -4 -12 -6" fill="currentColor" stroke="#5f4a3a"/><path d="M3 -17L7 -24" stroke="#5d4536" stroke-width="3"/><circle cx="13" cy="-21" r="1"/></g>
<g id="wi-fire"><path d="M-8 0L8 -3M8 0L-8 -3" stroke="#89523c" stroke-width="3"/><path d="M0 -3Q-9 -4 -6 -14L-3 -11L0 -23Q13 -4 0 -3" fill="#ee6951"/><path d="M0 -4Q-5 -6 1 -13Q6 -5 0 -4" fill="#ffda58"/></g>
<g id="wi-glow"><circle r="17" fill="url(#wi-amber)"/><circle r="2.6" fill="#fff7bc"/></g>
</defs>""")

def road(d,width=8,edge="#bf966b",face="#fff4d8"):
    return (f'<path d="{d}" fill="none" stroke="{edge}" stroke-width="{width+2}" opacity=".59"/>'
            f'<path d="{d}" fill="none" stroke="{face}" stroke-width="{width}" opacity=".94"/>'
            f'<path d="{d}" fill="none" stroke="{edge}" stroke-width="1.1" stroke-dasharray="3 6" opacity=".67"/>')

def terrain(a):
    defs(a)
    a('<rect width="1600" height="1100" fill="url(#wi-ocean)"/>')
    for w,c in [(98,"#bce4ea"),(89,"#9fd8e1"),(55,"#e6f7f5"),(50,"#bde9ea"),(32,"#d9f6ef"),(17,"#fffff4")]:
        a(f'<use href="#wi-shore" fill="none" stroke="{c}" stroke-width="{w}" opacity=".76"/>')
    a('<use href="#wi-shore" fill="url(#wi-grass)" stroke="#bba888" stroke-width="2"/>')
    a('<g clip-path="url(#wi-in)">')
    a('<use href="#wi-shore" fill="none" stroke="#fae8bb" stroke-width="49"/>')
    a("""<path d="M90 450L95 60L571 32L533 368Q478 460 295 482Z" fill="#bedbc6"/>
    <path d="M90 417Q160 352 257 387T471 381Q524 358 522 314Q404 486 305 465L120 477Z" fill="#8fbea7" opacity=".46"/>
    <path d="M367 116Q455 82 545 169L509 272Q451 169 328 216Q399 183 367 116" fill="#a4c8b6"/>
    <path d="M999 112Q1182 23 1400 120L1475 353Q1412 418 1333 399Q1205 456 1075 399Z" fill="#cfdf9f"/>
    <path d="M1020 184Q1107 84 1285 150Q1381 177 1466 155L1440 262Q1394 151 1179 178L1047 231" fill="#9dc189"/>
    <path d="M1042 361Q1139 204 1252 254T1467 315L1430 343Q1339 351 1247 298Q1158 263 1042 361" fill="#accd90"/>
    <path d="M388 6L1110 6Q1036 81 1056 172Q1110 302 1153 398Q1110 462 925 449L791 420Q572 470 409 465Q430 383 523 304Q582 245 462 151Z" fill="#eef7f9"/>
    <path d="M473 320Q542 256 565 146Q681 73 833 109T1035 192L1090 343Q968 293 870 349T473 320" fill="#d3e7f0"/>
    <path d="M426 337Q516 293 603 333T781 323M916 359Q996 278 1136 361Q1079 328 916 359" fill="#fff"/>
    <path d="M88 461Q223 439 353 477Q416 516 485 546L467 658Q435 707 440 792L333 903Q223 781 120 753Z" fill="#f3ce9d"/>
    <path d="M98 503Q216 456 311 521T442 534L419 610Q274 553 226 609T82 614Z" fill="#e5a473" opacity=".69"/>
    <path d="M137 622Q304 595 411 692L357 706Q259 666 107 703" fill="#fbe1aa"/>
    <path d="M129 807Q204 734 310 827L405 955Q242 918 102 847" fill="#f9dfac"/>
    <path d="M473 573Q578 406 776 451T1171 427L1347 519L1344 735Q1207 750 1020 700T662 726Q457 751 473 573" fill="#d1dfa6"/>
    <path d="M635 506Q804 435 1080 501L1040 702Q831 769 689 686Z" fill="#f3dfbe"/>
    <path d="M301 1056Q332 913 420 844Q566 760 696 790Q731 874 859 922T1110 958L1150 1100Z" fill="#abd393" opacity=".49"/>
    <path d="M1212 405Q1365 387 1412 315L1533 371L1520 965L1322 919L1138 800Q1288 760 1247 689L1271 529Z" fill="#ede7ca"/>
    <path d="M1427 491Q1394 545 1434 642L1366 754L1193 746L1219 791L1407 803L1544 676L1533 479Z" fill="#f8dcab"/>
    <path d="M1091 819Q1209 766 1447 792L1411 1020L1107 1084Q1046 925 1091 819" fill="#f3e3b7"/>
    <path d="M858 987Q962 939 1103 973L1094 1100H787Z" fill="#ffe1a8"/>
    <use href="#wi-shore" fill="none" stroke="#fbf4d3" stroke-width="13" opacity=".84"/></g>""")
    # 山脉与积雪
    for x,y,w,h in [(560,150,132,118),(1022,134,120,115),(628,111,164,186),(951,99,158,193),(709,132,163,153),(867,114,161,163),(798,135,156,150)]:
        a(f'<g transform="translate({x} {y}) scale({w/145:.2f} {h/150:.2f})">'
          '<path d="M-143 138L-98 90L-80 88L-52 43L-44 47L-5 0L9 4L25 32L40 35L65 75L83 67L111 111L143 145Q36 124 -5 147Q-50 160 -143 138" fill="#97b5d1" stroke="#779bb8" stroke-width="1.5"/>'
          '<path d="M-142 138L-98 90L-80 88L-52 43L-44 47L-5 0L-10 39L-34 85L-10 70L-34 104L-43 105L-57 132L-81 123Z" fill="#e0eef6"/>'
          '<path d="M-5 0L9 4L25 32L40 35L65 75L43 60L50 84L22 52L36 99L14 74L-2 42L-24 74L-19 54L-56 90L-46 69L-80 88L-52 43L-44 47Z" fill="#fcffff"/>'
          '<path d="M-100 134L-60 90L-68 110L-43 96M-12 135L5 95L1 115L15 103L49 145L11 131M63 99L81 69L103 108L84 92L89 108L76 91" fill="#bdd8ea"/>'
          '<path d="M-146 144Q-83 110 -28 139Q22 111 78 127L144 146Q-31 164 -146 144" fill="#edf8ff" opacity=".9"/></g>')
    for x,y,k in [(1426,334,1),(1443,407,.8),(1381,503,.61),(1377,695,.8),(1280,948,.76),(1329,826,.87)]:
        a(f'<g transform="translate({x} {y}) scale({k})"><path d="M-20 -5L28 -23L50 -1L52 30L39 39L38 55L6 72L-6 44Z" fill="#bac4b5" stroke="#909c9b"/>'
          '<path d="M-22 -5L30 -25L48 1L33 8L33 25L10 37L9 61L-10 42Z" fill="#fff9dc"/>'
          '<path d="M10 37L12 65M25 30V50M36 9V32M46 5V22" stroke="#f4ebd3" stroke-width="4"/></g>')
    for x,y,k in [(167,570,.83),(250,544,.63),(328,548,.68),(367,552,1.04),(147,697,.51),(365,704,.68),(230,745,.43)]:
        a(f'<g transform="translate({x} {y}) scale({k})"><path d="M-68 0L-43 -16L-37 -39L-28 -44L-25 -65H25L29 -39L38 -34L44 -11L71 1Q30 9 -68 0" fill="#c67954" stroke="#ae6749"/>'
          '<path d="M-68 0L-43 -16L-37 -39L-28 -44L-25 -65H16L8 -49L-4 -47L-9 -29L-20 -25L-26 -9Z" fill="#f6b27d"/>'
          '<path d="M-30 -66Q-18 -71 28 -67L29 -60H-29Z" fill="#ffce91" stroke="#bf7350"/><path d="M-24 -47H25M-36 -32H-6M1 -15H36" stroke="#9f5b4a" opacity=".55" stroke-width="4"/></g>')
    for d in ['M235 293Q261 253 304 269T366 259Q411 249 419 290Q410 307 389 306Q368 330 311 320Q235 328 235 293Z',
              'M130 364Q169 322 198 348Q270 341 241 378Q210 383 189 374T130 364Z',
              'M244 197Q245 167 294 183T341 206Q338 227 289 215T244 197Z',
              'M957 376Q999 345 1035 360Q1105 378 1057 408Q988 426 965 396Z']:
        a(f'<path d="{d}" fill="url(#wi-lake)" stroke="#fffff4" stroke-width="4"/>')
    a('<path d="M968 378l46 -11m-14 14 42 -9m-24 25 43 -11" fill="none" stroke="#e9fcff" stroke-width="3"/>')
    a(road("M291 225Q380 233 405 219T526 299L608 317Q701 355 599 405L510 425L454 461L330 426Q242 416 201 393M440 318Q365 373 276 339L213 307L217 212L291 225M601 406L684 421",6))
    a(road("M1005 304L1096 338L1187 355L1252 267Q1327 306 1391 298L1443 414L1450 519L1490 623L1436 723L1394 784L1314 884L1186 888L1185 988L1246 1005M1195 351L1267 363M1097 336Q1066 255 1141 252L1252 267M1108 393L1097 338M1175 374L1107 488",7))
    a(road("M232 466Q189 495 190 522L291 563L287 632L166 681L157 809L221 837Q275 810 303 758L430 745Q454 660 417 605L283 634M355 856L399 786L430 745M447 601L467 574",8,"#bc7855","#f9e4b9"))
    a(road("M472 579Q532 609 560 588L661 565L745 541L960 545L1055 564Q1197 601 1304 611L1458 629M601 409Q648 483 601 515L567 583L530 670L476 722L424 743M531 670L588 693L618 768L674 816L721 775L776 800L917 801L1065 812L1175 889M589 694L636 602M760 490L749 615L740 706L789 803M738 616L1030 636L1225 598L1198 454L1107 489L1056 564L972 706L920 814L881 920L928 1029M730 705L853 735L969 707L1104 692L1217 693L1268 605M849 520L853 735M1104 692L1107 494M1209 694L1226 778L1320 881L1253 993M881 920L838 879L762 936Q682 981 669 1014L588 1001Q489 983 368 899M927 1029Q973 961 1122 985L1185 985",10))
    for c,w in [("#9bb295",37),("#ffefc4",33),("#539eb5",27),("#86ced8",22),("#b6e9e8",12)]:
        a(f'<path d="{RIVER}" stroke="{c}" stroke-width="{w}" fill="none"/>')
    a('<path d="M846 1035Q850 1050 830 1062Q856 1055 881 1059Q869 1053 867 1031" fill="#86ced8"/>')
    for x,y in [(851,1044),(858,1056),(674,513),(641,637),(670,760),(731,835),(836,976)]:
        a(use('surf',x,y,.49))
    for x,y,deg,w,col in [(656,565,-9,61,"#c28e62"),(697,796,-42,57,"#b97f57"),(798,909,-37,92,"#8295a2")]:
        a(f'<g transform="translate({x} {y}) rotate({deg})"><rect x="{-w/2}" y="-7" width="{w}" height="14" fill="{col}" stroke="#566372"/>'
          f'<path d="M{-w/2} 0h{w}" stroke="#fff7db" stroke-width="11" opacity=".47" stroke-dasharray="1 5"/>')
        for j in [-1,1]:
            a(f'<path d="M{-w/2} {8*j}h{w}" stroke="#565464" stroke-width="2.4"/>')
            if w==92:a(f'<path d="M-46 {8*j}'+f'l7.67 {10*j} 7.67 {-10*j}'*6+'" stroke="#485b6c" fill="none" stroke-width="2"/>')
        a('</g>')
    for c,w,dash in [("#755844",12,"2 4"),("#705344",8,"none"),("#e5c18e",4,"none")]:
        a(f'<path d="M102 696Q206 665 325 659T520 603" fill="none" stroke="{c}" stroke-width="{w}" stroke-dasharray="{dash}"/>')
    a("""<path d="M1225 267Q1285 284 1396 303" stroke="#85919a" stroke-width="13" fill="none"/><path d="M1225 267Q1285 284 1396 303" stroke="#d6d9d7" stroke-width="10" stroke-dasharray="4 2" fill="none"/>
    <rect x="787" y="530" width="130" height="80" rx="17" fill="#f8ebcf" stroke="#d2b992" stroke-width="3"/>
    <rect x="787" y="530" width="130" height="80" rx="17" fill="url(#wi-stone)"/>
    <g transform="translate(851 570)" stroke="#6f939c" stroke-width="1.8"><ellipse cy="5" rx="25" ry="12" fill="#b6c8cd"/><ellipse rx="25" ry="10" fill="#8cdde2" stroke="#fff"/><path d="M-5 4L-2 -15H2L5 4Z" fill="#f5e3c1"/><ellipse cy="-11" rx="11" ry="4" fill="#8cccd7"/>
    <path d="M-19 0Q-14 -18 -7 -10M19 0Q14 -18 7 -10M-8 -12Q-6 -29 0 -14Q6 -29 8 -12" fill="none" stroke="white" stroke-width="2"/></g>""")


def points(s):
    return (tuple(map(int,p.split(','))) for p in s.split())

def gardens(a):
    rng=random.Random(1106)
    cones=["#4d8e80","#488279","#386870","#6c9f8c"]
    leaves=["#8bb260","#85ac75","#739e78","#afbe65","#76ab8b"]
    beds={
        "fir":"191,209 169,254 188,332 222,349 249,249 340,172 316,160 351,247 370,146 446,133 479,173 485,239 459,308 403,352 375,382 321,378 262,400 150,428 240,441 343,451 479,350 528,219",
        "frost":"524,183 566,143 546,269 534,319 484,394 578,373 631,377 709,291 966,310 1022,344 1072,245 1042,186 1077,318 1112,411 570,447 643,443",
        "oak":"1090,166 1209,177 1340,205 1155,303 1359,335 1199,401 1397,409 533,487 559,527 594,579 520,629 638,541 682,652 787,665 931,524 1009,491 1092,549 1151,513 1237,553 1264,642 1144,712 1081,742 980,757 936,822 874,782 723,722 623,891 695,870 500,988 1077,970 747,1028",
        "poplar":"1141,938 1104,885 1219,847 1280,797 1344,835 1290,937 1255,977 1195,920 1340,739",
        "cactus":"163,535 264,483 296,510 258,643 220,700 378,612 370,763 243,782 329,815 410,572 132,598",
        "palm":"156,795 239,882 281,896 357,964 411,980 875,989 998,1004 1041,1026 1300,744 1389,675 1469,539 1466,682 1414,787"}
    spots=[]
    for sym,clumps in beds.items():
        for x,y in points(clumps):
            for j in range(1 if sym=="palm" else (2 if sym=="cactus" else rng.randint(3,6))):
                u=x+(0 if not j else rng.randint(-32,32))
                v=y+(0 if not j else rng.randint(-15,19))
                if any(abs(u-X)<40 and Y-61<v<Y+32 for X,Y in HOMES.values()):continue
                if any(abs(u-X)<12 and abs(v-Y)<10 for Y,X,_ in spots):continue
                if (563<u<612 and 355<v<435) or (1213<u<1289 and 380<v<480) or (295<u<388 and 100<v<139) or (245<u<409 and 265<v<337) or (379<u<595 and 787<v<952) or (695<u<951 and 292<v<490) or (1310<u<1342 and 297<v<398) or (964<u<1030 and 949<v<1018):continue
                k=rng.randint(56,99)/100 if j else rng.randint(88,123)/100
                spots.append((v,u,use(sym,u,v,k,rng.choice(leaves if sym=="oak" else cones))))
    for v,u,tree in sorted(spots):a(tree)
    for name,coords in {
        "fleece":"1095,207 1106,221 1192,144 1224,195 1338,223 1354,226 1380,215 1138,331 1070,288",
        "lamp":"475,505 688,664 787,628 910,626 916,550 785,564 990,636 1140,648 1168,376 1304,270 1341,284 1374,294 1187,516 733,820 919,943 715,988",
        "surf":"260,283 325,303 351,281 158,357 302,205 1534,340 1540,570 1512,622 115,841 1442,905 1493,858 1560,780 1435,177 1160,47 300,1007 491,1045 66,467 81,513 66,659 109,944 144,928 386,1049 1331,1033 1350,1006 65,260 556,38 696,35 1050,1055 911,1070 726,1069 33,805 43,578 1515,266 1526,472 56,352 94,323 462,28 1069,54 1544,660 80,200 1132,1071 43,951",
        "gull":"78,720 99,734 58,729 1494,221 1517,192 1548,222 1441,877 1459,863 336,1033 364,1020 47,321 66,299 83,316 1189,1054 1177,1070"
    }.items():
        for x,y in points(coords):a(use(name,x,y,rng.uniform(.58,1.18) if name in ('surf','gull') else 1))
    for x,y,k,c in [(69,777,1.25,"#d0664b"),(1277,1054,.93,"#426690"),(1394,939,.61,"#c55245"),(119,175,.68,"#45718d"),(1533,405,.82,"#d16d51"),(535,1073,.58,"#506d7d")]:a(use("boat",x,y,k,c))
    for x,y,w,h,n in [(610,732,48,36,14),(571,650,48,35,11),(1092,917,42,38,10),(1181,534,45,28,10),(658,929,94,37,19),(989,939,57,23,12),(376,695,62,32,9),(372,353,54,27,7),(1203,182,49,33,11),(1116,275,67,32,10),(1298,929,66,29,8),(1089,667,68,44,10),(511,530,56,39,11),(706,745,36,37,6)]:
        for _ in range(n):
            u,v=x+rng.randint(-w,w),y+rng.randint(-h,h)
            if not any(abs(u-X)<31 and Y-49<v<Y+14 for X,Y in HOMES.values()):
                a(use("bloom",u,v,.86,rng.choice(["#df715f","#f99ea2","#f6b541","#ad8dc6"])))

def landmarks(a):
    # 道具随本户坐标一起移动
    def at(who,svg):
        if who in HOMES:
            x,y=HOMES[who]
            a(f'<g transform="translate({x:g} {y:g})">{svg}</g>')
    def fence(x,y,n):
        return (f'<g transform="translate({x} {y})" stroke="#906b4c" stroke-width="2">'
                f'<path d="M0 -6h{10*n}M0 -2h{10*n}" stroke="#b18258"/>'
                +''.join(f'<path d="M{i*10} 0v-10"/>' for i in range(n+1))+'</g>')
    def deck(x,y,w,h):
        return (f'<g transform="translate({x} {y})"><rect width="{w}" height="{h}" fill="#bf8b5c" stroke="#83614c" stroke-width="1.6"/>'
                +''.join(f'<path d="M0 {j}h{w}" stroke="#f2c892"/>' for j in range(4,h,5))
                +''.join(f'<circle cx="{u}" cy="{v}" r="2.3" fill="#664b46"/>' for u in [1,w-1] for v in range(3,h,18))+'</g>')
    at("wayne",deck(-65,-16,52,16)+use("auto",47,11,.85,"#459365")+use("fire",-35,34,.8))
    at("kenny",deck(21,-15,48,14))
    at("wildbill",'<path d="M-34 -40l-5 -22m8 21 1 -26m6 27 4 -15M29 -40l5 -22m-10 20 1 -22" stroke="#857941" fill="none" stroke-width="2.6"/><path d="M27 -12h20m-20 -4h20m-20 -4h20" stroke="#855a38" stroke-width="3"/>')
    for x,y in [(350,214),(451,209),(373,245)]:
        a(f'<g transform="translate({x} {y})"><path d="M-12 0V-14L0 -23L12 -14V0Z" fill="#f8deb7" stroke="#795336"/><path d="M-15 -14L0 -24L15 -14M-7 -14V0M7 -14V0M-10 -12H10" stroke="#8e5938" stroke-width="3" fill="none"/><path d="M-3 0V-8H3V0Z" fill="#ae6548"/></g>')
    at("buck",'<g transform="translate(58 11)"><ellipse rx="8" ry="5" fill="#5a8856"/><circle cx="8" r="3" fill="#85ac60"/><path d="M-3 -4L2 -1L0 4" stroke="#c3ce79" fill="none"/></g>')
    at("johnmoon",use("bloom",31,-7,1.1,"#fffdf2"))
    at("silk",use("auto",58,9,1,"#4b5d6a")+'<path d="M48 -7l10 -4 8 1" stroke="#fff" stroke-width="3"/>')
    at("robert",'<g stroke="#846145" fill="none"><path d="M-30 5v-38m-6 5h12M-51 62V29m-6 5h12M-59 111V78m-6 5h12" stroke-width="2.4"/><path d="M0 -26Q-20 -17 -30 -29Q-30 25 -51 34Q-47 78 -59 83"/></g>')
    at("greaves",'<g transform="translate(13 -4)"><path d="M23 -8V-37" stroke="#594e47" stroke-width="2"/><rect x="14" y="-41" width="18" height="13" fill="#f9faf7" stroke="#4c6886"/><path d="M18 -29l3 9h5l3 -9" fill="none" stroke="white" stroke-width="2"/><ellipse cx="23" cy="-29" rx="7" ry="1.7" fill="#c44d40"/></g>')
    a('''<g transform="translate(590 401)"><circle r="10" fill="white" stroke="#86abcd"/><circle cy="-14" r="7" fill="white" stroke="#86abcd"/><path d="M-8 -8H6L9 0" stroke="#d35e53" fill="none" stroke-width="4"/><path d="M-9 -20H9M-4 -21V-26H4V-21" stroke="#30455b" stroke-width="3"/><circle cx="-3" cy="-15" r="1"/><circle cx="3" cy="-15" r="1"/><path d="M0 -13H7" stroke="#dc8443" stroke-width="2"/></g>''')
    at("sambell",'<g id="wi-sarang"><path d="M-49 -26v23" stroke="#775546" stroke-width="3"/><rect x="-66" y="-31" width="35" height="13" rx="2" fill="#935e44" stroke="#573f38"/><text x="-48" y="-22" fill="#fff5d1" font-family="Georgia,serif" font-size="9" text-anchor="middle">Sarang</text></g>')
    # 高地的机场与雨巷
    a('''<g transform="translate(1316 380) rotate(-8)"><rect x="-79" y="-13" width="158" height="26" rx="4" fill="#869097" stroke="#fffce8" stroke-width="2"/>
    <path d="M-74 0H74" stroke="white" stroke-width="2" stroke-dasharray="10 6"/><path d="M-69 -9V9M69 -9V9" stroke="#eee" stroke-width="5" stroke-dasharray="1 2"/>
    <g transform="translate(10 0) rotate(15)" fill="#e6ebee" stroke="#3e566a" stroke-width="1.5">
    <path d="M-7 0Q-5 -32 2 -32L7 -30L7 -4L25 -2V-10L30 -12L31 0L30 12L25 10V2L7 4L7 30L2 32Q-5 32 -7 0"/><path d="M-22 -4Q-2 -8 30 0Q-3 8 -22 4Z"/><ellipse rx="6" ry="3" fill="#516e81"/><path d="M-24 -11V11" stroke-width="3"/></g>
    <path d="M80 -3V-31" stroke="#7d685e" stroke-width="2"/><path d="M80 -33L106 -29V-25L80 -21Z" fill="#d56551" stroke="#b95349"/><path d="M86 -32V-22M96 -30V-24" stroke="white" stroke-width="4"/></g>''')
    at("stoppard",use("post",-54,5,1.05))
    a('<path d="M1220 213l-4 10m18 -34 -5 12m17 -32 -5 12m37 -11 -4 11m20 10 -5 14m17 9 -4 11m26 -33 -5 13m-7 26 -4 11m28 -6 -5 14m20 -38 -5 13" fill="none" stroke="#709db7" stroke-width="1.6"/>')
    at("hector",'<path d="M-72 3l20 -33 19 33Z M23 -7l14 -28 16 28Z" fill="#d6a275" stroke="#8d573c" stroke-width="1.6"/><path d="M-60 3l8 -18 5 18ZM31 -7l6 -12 4 12" fill="#854d3e"/>'+use("fire",-30,25,1.15)+use("horse",58,19,.72,"#a76447"))
    at("bronco",use("horse",44,1,.8,"#a86f42")+'<path d="M54 -18l3 -9 -3 -5m2 6 4 -3M51 -18l-2 -9 -5 -3m5 3 2 -4" fill="none" stroke="#724c34" stroke-width="2"/>')
    at("bush",fence(22,-7,6)+use("horse",51,-18,.75,"#986440"))
    at("charley",fence(-50,19,6)+use("horse",-45,-11,.85,"#7d939a"))
    at("qiutu",'<g transform="translate(-36 2)" stroke="#41444b" stroke-width="2.5" fill="none"><circle cx="-8" r="5.8"/><circle cx="10" r="5.8"/><path d="M-8 0L-2 -9H6L10 0L4 -15H9M-10 -10H1"/><rect x="-14" y="-15" width="12" height="7" rx="2" fill="#a67c52"/></g>')
    at("trent",'<g transform="translate(-2 36)"><path d="M-24 -5V-15H2V-23H13L19 -15L24 -12V-4Z" stroke="#39566c" stroke-width="1.6" fill="#75bce3"/><path d="M5 -21H12L17 -15H5Z" fill="#e9f8ff"/><circle cy="-4" cx="-16" r="5" fill="#34495e"/><circle cy="-4" cx="15" r="5" fill="#34495e"/><path d="M-20 -16l5 -5 9 4 -12 -14" stroke="#604f45" fill="#e1604b" stroke-width="2"/></g>')
    at("jerry",use("auto",-37,25,.77,"#d96e51")+use("auto",0,34,.78,"#679ab4")+use("auto",36,26,.83,"#eca755"))
    at("clay",'<g stroke="#8c4341" fill="#dc6254"><path d="M-34 -12v-23h10v23ZM22 0v-23h10V0Z"/><path d="M-32 -31h6v6h-6ZM24 -19h6v6h-6Z" fill="#ffefc8"/></g>')
    at("francis",'''<g transform="translate(48 -10)" stroke="#527879" stroke-width="1.3">
    <path d="M-19 1V-24L0 -41L19 -24V1Z" fill="#cbefeb" fill-opacity=".87"/>
    <path d="M-16 0Q-17 -25 -7 -10Q-1 -29 3 -9Q15 -25 16 1" fill="#72ac69"/>
    <path d="M-20 -24H20M-18 -11H18M-10 -32V1M0 -41V1M10 -32V1" fill="none"/>
    <path d="M-16 -14l4 -7M2 -14l5 -8" stroke="white" stroke-width="2"/><circle cx="-7" cy="-8" r="2.7" fill="#f57561"/><circle cx="8" cy="-5" r="3" fill="#e193ae"/></g>''')
    at("bowen",use("oak",-31,4,1.37,"#669365"))
    at("sampinkett",fence(-36,18,7))
    at("randy",'<path d="M-37 1v-15m8 15v-15m-16 15v-13m-4 5h27M26 -11h25M30 1v-14m8 14v-14m8 14v-14" stroke="#fff" stroke-width="3"/>')
    at("gary",use("post",33,-2,1.25)+'<g transform="translate(35 -29) rotate(9)"><rect x="-10" y="-6" width="20" height="12" fill="#fff" stroke="#62483c"/><path d="M-10 -6L0 1L10 -6" stroke="#c65148" fill="none"/></g>')
    at("youngsam",'<path d="M49 39V15M69 39V15" stroke="#715741" stroke-width="3"/><rect x="44" y="6" width="30" height="22" fill="#a16b46" stroke="#6c4932" stroke-width="2"/><path d="M48 10l10 1 -1 11 -10 -1ZM61 12h9v8h-9Z" fill="#ffefb9"/>')
    at("dixon",'<ellipse cx="29" cy="-1" rx="9" ry="5" fill="#679264" stroke="#355745"/><circle cx="38" cy="-2" r="3" fill="#7ba355"/>')
    at("reston",'<path d="M-43 0v-14h15V0ZM-52 -14v-14h15v14Z" fill="#ce9961" stroke="#7e6047"/><path d="M-44 -27v5m9 9v6" stroke="#f7e1b0" stroke-width="4"/>')
    a(deck(648,1007,24,75)+deck(1228,995,16,62))
    a('<path d="M631 1071H687" stroke="#735642" stroke-width="14"/><path d="M632 1071H686" stroke="#d3a372" stroke-width="10"/>')
    at("rob",'''<path d="M-50 -9V-69Q0 -45 73 -83V-12" stroke="#735443" stroke-width="2.5" fill="none"/>
    <g id="wi-rancho" transform="translate(67 -29) rotate(-8)"><rect x="-27" y="-9" width="54" height="16" rx="2" fill="#965035" stroke="#673928"/><text text-anchor="middle" y="2" font-family="Georgia,serif" font-size="10" font-style="italic" fill="#ffecbb">El Rancho</text></g>''')
    for j,c in enumerate(["#ef594f","#ffdb60","#70d5e2","#fffed6"]*3):
        t=j/11
        a(f'<circle cx="{880+123*t:.1f}" cy="{949+48*t-62*t*t:.1f}" r="3.2" fill="{c}" stroke="#966445"/>')
    a('''<g transform="translate(679 992)" stroke="#694e42" stroke-width="1.4"><path d="M-12 0L-6 -51H7L14 0Z" fill="#fff9d9"/><path d="M-9 -33H9L10 -22H-10ZM-12 -9H12V0H-12Z" fill="#da5949"/><path d="M-9 -51V-64H9V-51Z" fill="#ffe681"/><path d="M-13 -64L0 -74L13 -64ZM-13 -50H13V-47H-13Z" fill="#425a71"/><path d="M0 0v-7" stroke-width="4"/></g>''')
    at("zaphod",use("surf",21,-9,1.16)+use("surf",39,3,.72))
    at("alexios",use("poplar",34,-20,1.1,"#598976")+use("oak",-33,-7,.92,"#a3ad71"))
    at("leonard",use("surf",-47,12,.72))
    at("flute",use("oak",39,-6,.95,"#9bab76"))
    at("manfromfuture",use("auto",-19,31,.92,"#c36c58"))


def finishing(a):
    a('<rect width="1600" height="1100" fill="url(#wi-paper)" opacity=".17" style="mix-blend-mode:multiply"/>')
    a('<g class="wi-night"><rect width="1600" height="1100" fill="url(#wi-twilight)"/>')
    rng=random.Random(42)
    for _ in range(104):
        x,y=rng.randrange(331,1430),rng.randrange(9,163)
        a(use("star",x,y,rng.uniform(.13,.69).__round__(2)))
    a('<path d="M680 935L605 1100H737Z" fill="#ffeda8" opacity=".16"/>')
    for u,v in [(475,488),(688,647),(787,611),(910,609),(916,533),(785,547),(990,619),(1140,631),(1168,359),(1304,253),(1341,267),(1374,277),(1187,499),(733,803),(919,926),(715,971),(679,935),(693,283),(820,352),(252,628),(395,329)]:
        a(use("glow",u,v,1.75 if u==679 else .94))
    for j in range(12):
        t=j/11
        a(use("glow",round(880+123*t,2),round(949+48*t-62*t*t,2),.68))
    for x,y in [(822,295),(859,318),(878,357),(859,396),(822,413),(785,396),(766,357),(785,318)]:
        a(use("glow",x,y,.9))
    # 底图招牌在夜幕上重印，灯光跟随水上乐园，留出两行字。
    if "owen" in HOMES:
        x,y=HOMES["owen"]
        a(use("glow",x+58,y-2,.84))
    for who,sign in [("owen","wizz"),("sambell","sarang"),("rob","rancho")]:
        if who in HOMES:
            a(use(sign,*HOMES[who]))
    a('</g>')
    a('''<g transform="translate(867 73)"><circle r="51" fill="url(#wi-haze)" opacity=".6"/><circle r="26" fill="#fffad9" stroke="#f2e7bd" stroke-width="1.6"/>
    <path d="M3 -25A26 26 0 0 1 5 25Q34 -2 3 -25" fill="#efd399" opacity=".6"/><g fill="#edd9ae" opacity=".64"><circle cx="-15" cy="-4" r="5"/><circle cx="11" cy="9" r="6"/><circle cx="-7" cy="12" r="3"/><circle cx="1" cy="-12" r="3"/></g></g>''')
    # 文字最后印，不压住门牌。总览模式用相同地点的放大字。
    for x,y,t in [(333,115,"西北松林"),(711,81,"北境雪山"),(1161,122,"英格兰高地"),(231,716,"红岩荒原"),(160,963,"西岸海滩"),(853,620,"中央小镇"),(1152,734,"住宅区"),(751,982,"夏天的河"),(1421,975,"地中海岸"),(1526,754,"东岸悬崖")]:
        a(f'<text transform="translate({x} {y})" text-anchor="middle" class="c-isle__zone">{t}</text>')
    a('<text x="679" y="1060" class="c-isle__lbl">码头</text><text x="1324" y="236" class="c-isle__lbl" text-anchor="middle">伦敦小街</text>')
    a('''<g transform="translate(1531 1020)" stroke="#3a6476" stroke-width="1.2">
    <circle r="38" fill="#fff9e7" stroke-width="2"/><circle r="33" stroke-dasharray="1 4" stroke-width="4" fill="none"/>
    <path d="M-20 20L-7 0L-20 -20L0 -7L20 -20L7 0L20 20L0 7Z" fill="#8dbab9"/>
    <path d="M-30 0L-7 -6L0 -33L7 -6L30 0L7 6L0 33L-7 6Z" fill="#faf2d8"/>
    <path d="M0 0V-33L-7 -6Z" fill="#d65841"/><path d="M0 0L7 -6L30 0ZM0 0V33L7 6ZM0 0L-30 0L-7 6Z" fill="#385467"/>
    <circle r="4" fill="#e8b363"/><text y="-44" class="c-isle__lbl" stroke="none" text-anchor="middle">N</text></g>
    <g transform="translate(44 60)" text-anchor="middle">
    <path d="M-18 -28Q-5 -14 -18 27L113 28L247 27Q234 -14 247 -28L112 -30Z" fill="#fff8e5" stroke="#376281" stroke-width="1.8"/>
    <path d="M-7 -22H235M-7 21H235" stroke="#dba76d" stroke-width="1.8"/>
    <text x="113" y="9" class="c-isle__ttl">冬 的 岛 屿</text>
    <text x="113" y="50" class="c-isle__sub">WINTER’S ISLAND</text></g>''')


def build():
    s = []
    a = s.append
    a("""{%- comment -%}
  🏝️ 冬的岛屿的底图（2026-11-03 第一版；2026-11-05 全岛的人都住进来以后，按 tools/island/make_map.py 画成大图）。
  她挑的「冬天的水彩雪岛」。坐标是 1600 × 1100；房子不画在这里，由 _pages/island/index.html 按 _data/island.yml 的 x / y（百分比）叠上去。
  ⚠️ 别手改这个文件：改 tools/island/make_map.py，再跑一遍。颜色写死，当一幅画。
{%- endcomment -%}
""")
    a(f'<svg class="c-isle__paint" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" role="img" '
      'aria-label="冬的岛屿：北边雪山，西北松林，东北英格兰高地，西边红岩荒原，中间小镇，南边夏天的河，东边悬崖和沙滩，东南地中海海岸" '
      'preserveAspectRatio="xMidYMid slice">')
    a('<g stroke-linecap="round" stroke-linejoin="round">')
    terrain(a)
    gardens(a)
    landmarks(a)
    # ── Jeremy 的游乐场：小镇北边一整块过曝的绿地。
    # 摩天轮在后，售票亭是页面另行叠上来的房子按钮，放在前景左侧；支架不再从房子里穿过。
    a('<g aria-label="游乐场" filter="url(#isle-wc-soft)">'
      '<path d="M690 355 C711 311 762 287 824 289 C893 291 949 321 969 364 C984 397 969 423 947 440 C958 466 929 491 883 503 C829 518 764 507 719 482 C691 466 681 441 690 415 C674 399 674 375 690 355 Z" fill="#f9f6d8" opacity=".92"/>'
      '<path d="M707 359 C731 323 772 307 824 307 C883 309 932 334 950 369 C961 393 947 414 927 427 C938 448 914 466 875 477 C830 489 781 481 744 460 C721 447 712 430 718 411 C698 398 695 378 707 359 Z" fill="#d9f294" opacity=".78"/>'
      '<ellipse cx="829" cy="395" rx="112" ry="72" fill="#efffba" opacity=".56"/>'
      '<ellipse cx="793" cy="326" rx="72" ry="23" fill="#ffffff" opacity=".46"/>'
      '</g>')

    # 游乐场内部故意不排成规整的一排：大设施在后，小摊位沿外圈散开，中间留给路和人。
    # 地面属于背景，可以保留水彩晕染；但游乐设施跟岛上的房子属于同一层。
    # 设施统一沿用 island-house 的 #34495e 硬描边、#fffaf2 建筑底色，再用 Jeremy 的四色做装饰。
    # 摩天轮、摊位和旋转木马是建筑结构，必须保持正圆、对称和竖直，不能套位移滤镜。
    a('<g aria-label="Jeremy 的游乐场" stroke-linecap="round" stroke-linejoin="round">'
      '<path d="M700 430 C714 367 764 326 824 326 C890 326 943 366 950 421 C953 451 929 476 889 488" fill="none" stroke="#fffdf0" stroke-width="8" opacity=".82"/>'
      '<path d="M700 430 C714 367 764 326 824 326 C890 326 943 366 950 421 C953 451 929 476 889 488" fill="none" stroke="#c9bea1" stroke-width="1.1" stroke-dasharray="2 7" opacity=".84"/>'
      # 彩旗横跨山脚，线细、颜色稍透，跟原图的小旗保持一个线条语言。
      '<path d="M700 306 Q824 274 951 306" fill="none" stroke="#34495e" stroke-width="1" opacity=".78"/>'
      '<g stroke="#34495e" stroke-width=".6" opacity=".94">'
      '<path d="M720 301 l7 1 l-3.5 7 Z" fill="#D95C57"/><path d="M756 292 l7 1 l-3.5 7 Z" fill="#9FEA58"/>'
      '<path d="M794 284 l7 0 l-3.5 7 Z" fill="#FFD0B8"/><path d="M834 281 l7 0 l-3.5 7 Z" fill="#D95C57"/>'
      '<path d="M877 285 l7 1 l-3.5 7 Z" fill="#9FEA58"/><path d="M919 295 l7 1 l-3.5 7 Z" fill="#D95C57"/></g>'
      # 摩天轮在后景：线条比旧版细，支架终止在地面；售票亭位于左前方，不再嵌进轮架。
      '<g aria-label="摩天轮">'
      '<circle cx="822" cy="350" r="53" fill="#fffaf2" fill-opacity=".82" stroke="#34495e" stroke-width="1.6"/>'
      '<circle cx="822" cy="350" r="44" fill="none" stroke="#9FEA58" stroke-width="1.25"/>'
      '<g stroke="#34495e" stroke-width="1">'
      '<path d="M822 297 V403 M769 350 H875 M785 313 L859 387 M859 313 L785 387"/>'
      '</g><circle cx="822" cy="350" r="4.8" fill="#D95C57" stroke="#34495e" stroke-width=".9"/>'
      '<path d="M822 350 L795 432 M822 350 L849 432 M787 432 H857" fill="none" stroke="#34495e" stroke-width="2.1"/>'
      '<g stroke="#34495e" stroke-width=".75">'
      '<path d="M822 294 v5"/><rect x="816" y="291" width="12" height="8" rx="2" fill="#D95C57"/>'
      '<path d="M859 311 v5"/><rect x="853" y="314" width="12" height="8" rx="2" fill="#9FEA58"/>'
      '<path d="M878 350 v5"/><rect x="872" y="353" width="12" height="8" rx="2" fill="#FFD0B8"/>'
      '<path d="M859 389 v5"/><rect x="853" y="392" width="12" height="8" rx="2" fill="#D95C57"/>'
      '<path d="M822 406 v5"/><rect x="816" y="409" width="12" height="8" rx="2" fill="#9FEA58"/>'
      '<path d="M785 389 v5"/><rect x="779" y="392" width="12" height="8" rx="2" fill="#FFD0B8"/>'
      '<path d="M766 350 v5"/><rect x="760" y="353" width="12" height="8" rx="2" fill="#9FEA58"/>'
      '<path d="M785 311 v5"/><rect x="779" y="314" width="12" height="8" rx="2" fill="#D95C57"/>'
      '</g></g>'
      # 旋转木马放在左外圈，不再堵住 Robert 的门口和名字。
      '<g aria-label="旋转木马" transform="translate(731 388)">'
      '<ellipse cy="28" rx="29" ry="6.5" fill="#f3e7cf" stroke="#34495e" stroke-width="1.1"/>'
      '<path d="M-28 2 Q0 -22 28 2 Z" fill="#fffaf2" stroke="#34495e" stroke-width="1.2"/>'
      '<path d="M-28 2 Q-17 -17 -7 2 M-7 2 Q0 -22 7 2 M7 2 Q17 -17 28 2" fill="#D95C57"/>'
      '<path d="M0 -20 v-9" stroke="#34495e" stroke-width="1.1"/><path d="M0 -29 l9 3.5 l-9 3.5 Z" fill="#9FEA58" stroke="#34495e" stroke-width=".65"/>'
      '<path d="M-19 2 v25 M0 2 v27 M19 2 v25" stroke="#34495e" stroke-width="1"/>'
      '<path d="M-24 18 q6 -7 12 0 q-4 6 -12 0 M-5 19 q6 -7 12 0 q-4 6 -12 0 M13 17 q6 -7 12 0 q-4 6 -12 0" fill="#fffaf2" stroke="#34495e" stroke-width=".8"/>'
      '</g>'
      # 山脚的两座真摊位：爆米花摊在右上，棉花糖摊在右下，彼此错开也避开 Silk。
      '<g aria-label="爆米花摊位" transform="translate(914 320)">'
      '<rect x="-20" y="0" width="40" height="31" rx="2.5" fill="#fffaf2" stroke="#34495e" stroke-width="1.2"/>'
      '<path d="M-23 0 h46 l-4 -10 h-38 Z" fill="#f3e7cf" stroke="#34495e" stroke-width="1"/>'
      '<path d="M-19 -10 h8 l-2 10 h-10 Z M-3 -10 h8 l2 10 h-10 Z M13 -10 h6 l4 10 h-8 Z" fill="#D95C57"/>'
      '<g fill="#fbe7a8" stroke="#34495e" stroke-width=".55"><circle cx="-10" cy="12" r="2.3"/><circle cx="0" cy="10" r="2.5"/><circle cx="10" cy="12" r="2.3"/></g>'
      '<path d="M-13 23 h26" stroke="#9FEA58" stroke-width="2.8"/>'
      '</g>'
      '<g aria-label="棉花糖摊位" transform="translate(907 409)">'
      '<rect x="-18" y="0" width="36" height="28" rx="2.5" fill="#fffaf2" stroke="#34495e" stroke-width="1.2"/>'
      '<path d="M-21 0 h42 l-4 -9 h-34 Z" fill="#f3e7cf" stroke="#34495e" stroke-width="1"/>'
      '<path d="M-17 -9 h8 l-2 9 h-10 Z M-1 -9 h8 l2 9 h-10 Z M15 -9 h2 l4 9 h-8 Z" fill="#9FEA58"/>'
      '<g stroke="#34495e" stroke-width=".7"><path d="M-9 20 v-9 M0 20 v-11 M9 20 v-9"/></g>'
      '<g fill="#FFD0B8" stroke="#34495e" stroke-width=".55"><circle cx="-9" cy="9" r="3.4"/><circle cx="0" cy="7" r="3.8"/><circle cx="9" cy="9" r="3.4"/></g>'
      '</g>'
      # 一只葡萄柚切面单独占着圆台，像一颗不肯解释用途的小行星。
      '<g aria-label="葡萄柚圆台" transform="translate(706 335)">'
      '<ellipse cy="13" rx="17" ry="5.5" fill="#f3e7cf" stroke="#34495e" stroke-width=".8"/>'
      '<circle r="14" fill="#D95C57" stroke="#34495e" stroke-width="1.1"/>'
      '<circle r="10.5" fill="#FFD0B8" stroke="#fffaf2" stroke-width="1.7"/>'
      '<path d="M0 0 L0 -12 M0 0 L10 -7 M0 0 L10 7 M0 0 L0 12 M0 0 L-10 7 M0 0 L-10 -7" stroke="#D95C57" stroke-width="1"/>'
      '<circle r="2.1" fill="#fff5d4"/>'
      '</g>'
      # 两只红气球都留在园内：一只拴在彩旗柱，一只拴在棉花糖摊，不再漂到邻居房顶。
      '<g fill="#D95C57" stroke="#34495e" stroke-width=".85">'
      '<ellipse cx="747" cy="303" rx="7" ry="9.5"/><path d="M747 312 C744 321 750 326 747 337" fill="none"/>'
      '<ellipse cx="884" cy="292" rx="7.5" ry="10"/><path d="M884 302 C880 314 888 322 884 334" fill="none"/>'
      '</g>'
      '</g>')
    # ── 南边夏天的河：水上乐园（滑梯）、球场
    # Water Wizz：以阁楼按钮为锚点，北侧门牌留空，南侧避开河口的 Carbone。
    owen = next((r for r in _ISLE["residents"] if r["id"] == "owen" and not r.get("draft")), None)
    if owen:
        x, y = owen["x"] * W / 100, owen["y"] * H / 100
        a(f'<g transform="translate({x:g} {y:g})" aria-label="Water Wizz 水上乐园" stroke-linecap="round" stroke-linejoin="round">')
        a('<path d="M-89 31Q-77 -7 -38 -16L23 -20Q47 -5 88 -6C130 5 103 49 81 60Q53 75 41 97Q-44 123 -81 80Z" fill="#a4cd9b" filter="url(#isle-wc-soft)"/>')
        # 漂流河绕过浅滩和躺椅，入口从办公室楼下接入
        loop = 'M-44 10C-61 5 -61 28 -61 42S-66 75 -41 87S-10 79 11 84S45 93 55 70S100 61 99 32S74 6 52 13Q40 18 23 11Z'
        a(f'<path d="{loop}" fill="#f5e6be" stroke="#fffdf0" stroke-width="18"/>'
          f'<path d="{loop}" fill="none" stroke="#409dad" stroke-width="13"/>'
          f'<path d="{loop}" fill="none" stroke="#78d7dd" stroke-width="10"/>'
          '<path d="M-50 81q7 5 15 5M65 11l7 -1M66 61l9 -4" stroke="white" stroke-width="1.6" fill="none"/>'
          '<path d="M-22 -23V31H6V-23Z" fill="#c79864" stroke="#815f48"/>'
          '<path d="M-21 18H5M-21 23H5M-21 28H5" stroke="#efd5ac" stroke-width="2"/>')
        pool = 'M-27 38Q-17 23 7 29C29 36 44 16 61 28Q78 44 53 54C34 60 38 78 10 70Q-4 66 -20 68C-40 68 -45 52 -27 38Z'
        a(f'<path d="{pool}" fill="#35bfc9" stroke="#fffdf5" stroke-width="6"/>'
          '<path d="M-24 40Q-9 30 8 35C24 41 49 23 58 35Q64 44 47 47C33 51 39 67 9 63Q-5 60 -20 62C-33 61 -37 49 -24 40Z" fill="#83dfec"/>'
          '<path d="M-5 44q5 3 10 0t10 0M1 56q4 3 8 0M32 39q5 3 11 0M-20 57l5 1" stroke="#ecfdff" fill="none" stroke-width="1.7"/>')
        # 魔鬼峰双道，一道回旋，一道直下，出口落在池水里
        a('<g transform="translate(-2 0) scale(.87 1)"><g stroke="#34495e" stroke-width="1.4" fill="none">'
          '<path d="M-69 -10v38M-52 -10v38M-69 28l17 -20M-69 8l17 20M-77 24l8 -34"/>'
          '<path d="M-74 -10v-10l13 -8 14 8v10Z" fill="#fffaf2"/>'
          '<path d="M-78 -19l17 -12 18 12Z" fill="#ed7455"/>'
          '<path d="M-74 -10h27" stroke-width="3"/>'
          '<path d="M-61 -31v-9l10 3 -10 3" fill="#35bfc9"/></g>')
        channels = [('M-54 -10Q-29 1 -42 21Q-54 37 -15 45','#d96b41','#ffaf52'),
                    ('M-66 -10C-87 14 -32 -1 -43 11S-76 17 -61 30S-33 28 -28 51','#277686','#3bc4cf')]
        for line, rim, fill in channels:
            for color, width in [(rim,10),(fill,7),('#fff7de',1.4)]:
                a(f'<path d="{line}" stroke="{color}" stroke-width="{width}" fill="none"/>')
        a('<path d="M-34 53l4 2 5 -3 5 1M-19 47l4 2 6 -3" stroke="#fff" stroke-width="3" fill="none"/>'
          '<g stroke="#fff" stroke-width="2"><path d="M-21 44l-2 -4m8 1 1 -4m6 5 3 -3m-23 18 -2 3" /></g></g>')
        for u,v,col in [(-60,61,'#f28055'),(22,87,'#ffcd58'),(97,41,'#f47872'),(23,53,'#f6a04d')]:
            a(f'<g transform="translate({u} {v}) rotate(24)" fill="none" stroke-width="3.6"><circle r="4.8" stroke="{col}"/><circle r="4.8" stroke="#fff" stroke-dasharray="3 4.54"/></g>')
        for u,v in [(-42,66),(77,34)]:
            a(f'<g transform="translate({u} {v})"><ellipse cy="5" rx="10" ry="8" fill="#805433" opacity=".24"/>'
              '<circle r="10" fill="#fffdf0" stroke="#b67953"/>'
              '<path d="M0 0L-7 -7A10 10 0 0 1 0 -10ZM0 0L7 -7A10 10 0 0 1 10 0ZM0 0L7 7A10 10 0 0 1 0 10ZM0 0L-7 7A10 10 0 0 1 -10 0Z" fill="#ef7654"/>'
              '<circle r="1.6" fill="#815f48"/></g>')
        a('<g id="wi-wizz" transform="translate(81 10) rotate(-12)" stroke="#795c42" stroke-width="2">'
          '<path d="M-7 -1v14M7 -1v14"/>'
          '<rect x="-21" y="-15" width="42" height="23" rx="3" fill="#fffaf2" stroke-width="1.2"/>'
          '<text y="-5.8" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="10" fill="#216b79" stroke="none">Water<tspan x="0" dy="10">Wizz</tspan></text></g></g>')

    a('<g transform="rotate(-6 1010 860)"><rect x="950" y="830" width="120" height="66" rx="3" fill="#b4d89a" stroke="#ffffff" stroke-width="2"/>'
      '<path d="M1010 830 v66" stroke="#ffffff" stroke-width="1.6"/><circle cx="1010" cy="863" r="10" fill="none" stroke="#ffffff" stroke-width="1.6"/>'
      '<rect x="950" y="851" width="12" height="24" fill="none" stroke="#ffffff" stroke-width="1.4"/><rect x="1058" y="851" width="12" height="24" fill="none" stroke="#ffffff" stroke-width="1.4"/></g>')
    # 肯特农场。谷仓、麦地和门前的树随 Clark 的房子一起定位。
    kent = next((r for r in _ISLE["residents"] if r["id"] == "clark" and not r.get("draft")), None)
    if kent:
        x, y = kent["x"] * W / 100, kent["y"] * H / 100
        a(f'<g aria-label="肯特农场" transform="translate({x:g} {y:g})" stroke-linecap="round" stroke-linejoin="round">')
        a('<g filter="url(#isle-wc-soft)">'
          '<path d="M-76 -32 Q-56 -53 -24 -75 Q5 -92 44 -79 Q60 -48 56 -5 Q45 51 -19 48 Q-48 39 -76 -32Z" fill="#f4e6b3"/>'
          '<path d="M-72 -31 Q-45 -50 -24 -71 Q-9 -79 20 -74 L-23 -18 -53 8Z" fill="#e8c572"/>'
          '<path d="M-50 13 Q-3 -23 47 -45 L53 -7 Q49 29 0 41 L-22 44Z" fill="#e6bc69"/></g>')
        # 麦垄与麦穗
        a('<g fill="none" stroke="#fff2be" stroke-width="2">')
        for i in range(5):
            a(f'<path d="M{-66+i*4} {-27+i*6} l51 -39 M{-42+i*6} {15+i*6} Q0 {i*6-9} 48 {-35+i*9}"/>')
        a('</g>')
        for u, v in [(-23,-37),(-32,-49),(-15,-64),(-25,24),(-15,35),(1,26),(19,21),(37,6),(44,-12),(35,-27)]:
            a(f'<path transform="translate({u} {v}) rotate(18)" d="M0 1v-11m0 9 -3 -3m3 0 3 -3m-3 0 -2 -2" stroke="#b88741" stroke-width="1.4" fill="none"/>')
        a('<path d="M-71 -57 C-96 3 -47 19 -14 -18 Q12 -47 32 -63" fill="none" stroke="#cead81" stroke-width="9"/>'
          '<path d="M-71 -57 C-96 3 -47 19 -14 -18 Q12 -47 32 -63" fill="none" stroke="#fff6dd" stroke-width="6.5"/>'
          '<g transform="translate(42 -52)" stroke="#34495e" stroke-width="1.2">'
          '<path d="M-16 0v-16l6 -9 9 -5 12 6 6 10V0Z" fill="#be5758"/>'
          '<path d="M-19 -14l7 -12 11 -6 14 7 7 12 -4 -1 -6 -9 -11 -5 -8 4 -6 10Z" fill="#465467"/>'
          '<path d="M-8 0v-14H8V0Z M-8 -14L8 0M8 -14L-8 0" fill="#99474b" stroke="#f6eedc" stroke-width="1.7"/>'
          '<rect x="-3" y="-23" width="6" height="5" fill="#f9d58a"/></g>'
          '<g transform="translate(-49 -6) scale(.89)">'
          '<ellipse cy="1" rx="16" ry="4" fill="#836431" opacity=".24"/>'
          '<path d="M-4 0Q0 -10 -3 -20L-11 -29 -2 -23 0 -34 2 -22 12 -30 3 -17Q1 -6 5 0Z" fill="#84634b" stroke="#58483b"/>'
          '<path d="M-18 -22Q-29 -24 -23 -36Q-24 -46 -13 -45Q-7 -58 5 -50Q17 -54 18 -42Q31 -38 21 -26Q14 -19 6 -23Q1 -16 -8 -22Z" fill="#779575" stroke="#465e55" stroke-width="1.2"/>'
          '<path d="M-21 -33Q-23 -43 -12 -42Q-5 -55 4 -47Q16 -49 16 -39Q10 -40 5 -34Q-2 -37 -9 -30Z" fill="#abb87d"/>'
          '<path d="M-15 -40Q-10 -45 -6 -43M-4 -47Q1 -48 3 -45" fill="none" stroke="#e0dca4" stroke-width="3"/></g>'
          '<path d="M16 32l34 -17m-34 22 34 -17m-33 19V28m11 5V23m11 5V18m11 4V11" stroke="#94714e" stroke-width="2" fill="none"/>'
          '</g>')

    finishing(a)
    a('</g>')
    a("</svg>")
    return "\n".join(s) + "\n"


if __name__ == "__main__":
    OUT.write_text(build(), encoding="utf-8")
    print(f"✓ 写好了 {OUT.relative_to(OUT.parents[1])}（{OUT.stat().st_size // 1024} KB）")
