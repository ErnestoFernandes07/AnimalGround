from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2] / 'art' / 'legacy'
ROOT.mkdir(exist_ok=True)

def portrait(name, top, bottom, glow, art, ground='forest'):
    scene = '''<path d="M0 180Q20 159 38 181Q61 151 76 180Q99 160 112 181L112 260H0Z" fill="#0a2926"/><path d="M320 160Q295 137 275 177Q253 155 234 188Q212 164 192 192L192 260H320Z" fill="#0b2525"/><path d="M0 245Q75 212 159 237Q238 216 320 240V260H0Z" fill="#122d2a"/><g fill="none" stroke="#66916c" stroke-width="2" opacity=".45"><path d="M20 260Q26 211 42 193M29 232Q7 220 12 209M32 221Q52 209 56 197M291 260Q280 210 269 196M282 229Q301 209 304 209M278 217Q257 212 252 195"/></g>'''
    if ground == 'water':
        scene = '''<g fill="none" stroke="#88d2ba" opacity=".2"><ellipse cx="160" cy="190" rx="132" ry="38"/><ellipse cx="160" cy="192" rx="104" ry="26"/><path d="M0 84Q70 67 126 84T320 84M0 234Q82 218 160 231T320 234"/></g><path d="M8 260Q36 207 18 169Q66 207 47 260M285 260Q260 214 287 175Q278 224 310 244V260" fill="#204f43"/><g fill="#a3e4c9" opacity=".28"><circle cx="57" cy="76" r="4"/><circle cx="262" cy="112" r="6"/><circle cx="247" cy="86" r="3"/></g>'''
    data=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260" role="img" aria-label="{name}"><defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient><radialGradient id="halo"><stop stop-color="{glow}" stop-opacity=".55"/><stop offset="1" stop-color="{glow}" stop-opacity="0"/></radialGradient><linearGradient id="gold" x2=".8" y2="1"><stop stop-color="#f9d790"/><stop offset=".5" stop-color="#c89b51"/><stop offset="1" stop-color="#77502f"/></linearGradient><linearGradient id="fur" x2="1" y2="1"><stop stop-color="#eab36c"/><stop offset=".55" stop-color="#b7753e"/><stop offset="1" stop-color="#74452d"/></linearGradient><linearGradient id="silver" x2="1" y2="1"><stop stop-color="#ccd4d2"/><stop offset=".55" stop-color="#7d9da5"/><stop offset="1" stop-color="#3e626c"/></linearGradient><linearGradient id="emerald" x2="1" y2="1"><stop stop-color="#8fc68f"/><stop offset=".45" stop-color="#379d88"/><stop offset="1" stop-color="#14535c"/></linearGradient><linearGradient id="plum" x2="1" y2="1"><stop stop-color="#bb99ce"/><stop offset=".5" stop-color="#776092"/><stop offset="1" stop-color="#3e3a66"/></linearGradient><filter id="shadow" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#020d12" flood-opacity=".55"/></filter></defs><path fill="url(#bg)" d="M0 0H320V260H0Z"/><circle cx="162" cy="98" r="139" fill="url(#halo)"/><g opacity=".28" fill="none" stroke="#b4ba8c"><circle cx="160" cy="133" r="103"/><circle cx="160" cy="133" r="108" stroke-dasharray="1 12"/></g><g fill="#d4d3a0" opacity=".55"><circle cx="46" cy="64" r="1.5"/><circle cx="263" cy="47" r="2"/><circle cx="229" cy="93" r="1"/><circle cx="88" cy="29" r="1"/><circle cx="282" cy="167" r="1.5"/></g>{scene}<g filter="url(#shadow)">{art}</g><path d="M0 259H320" stroke="#9f935b" stroke-opacity=".3"/></svg>'''
    (ROOT / f'{name}.svg').write_text(data, encoding='utf8')

portrait('felinos', '#203c3b','#102721','#d1b56d', '''
<path d="M72 260Q74 211 102 190Q126 178 146 183Q197 168 229 203Q249 222 250 260" fill="url(#fur)"/>
<path d="M104 193Q115 239 160 253Q206 230 218 192Q176 169 104 193" fill="#e2c995"/>
<path d="M93 118L78 54L120 72Q157 53 191 72L236 48L225 119Q229 165 199 192L159 216L117 191Q85 166 93 118Z" fill="url(#fur)"/>
<path d="M84 60L78 26L95 52M225 57L244 21L237 56" fill="#192b29"/>
<path d="M88 65L103 108L121 83Z M199 83L219 108L229 61Z" fill="#513c34"/>
<path d="M97 111Q118 82 146 88L160 108L177 86Q206 84 223 108L206 111L210 128L191 122L177 137H145L128 123L107 131L112 115Z" fill="#68472f" opacity=".55"/>
<path d="M94 139L72 146L89 156L77 170L101 171L93 188L122 184L147 208L161 209L199 183L227 187L218 171L240 162L224 152L241 139L221 138Q198 171 160 166Q126 167 94 139Z" fill="#e3c99b"/>
<path d="M110 125Q126 116 143 126Q130 145 115 135Z M178 126Q195 115 211 124L205 136Q188 145 178 126Z" fill="#1f2e28"/>
<path d="M116 126Q129 121 138 127Q128 137 118 131Z M183 127Q197 121 207 126L202 132Q192 137 183 127Z" fill="#c6d483"/>
<path d="M126 123V135M196 123V135" stroke="#172c29" stroke-width="4"/>
<path d="M159 128L145 158L160 170L176 158Z" fill="#c38e53"/>
<path d="M146 157Q160 152 174 157L161 168Z" fill="#3f3430"/>
<path d="M161 168V181M161 181Q148 190 139 182M161 181Q173 190 183 181" fill="none" stroke="#594633" stroke-width="2"/>
<g stroke="#efe0b3" stroke-width="1.3" opacity=".7"><path d="M133 169L82 158M134 175L76 175M186 169L238 156M186 177L241 176"/></g>
<g fill="#654831" opacity=".7"><path d="M145 83L150 109L154 85M167 83L170 106L177 84"/><ellipse cx="113" cy="213" rx="4" ry="7"/><ellipse cx="95" cy="237" rx="3" ry="6"/><ellipse cx="217" cy="219" rx="4" ry="6"/><ellipse cx="229" cy="242" rx="3" ry="6"/></g>
<path d="M114 213Q160 239 209 210" fill="none" stroke="#374e3d" stroke-width="9"/><path d="M151 231L160 221L170 231L160 244Z" fill="url(#gold)"/>
''')

portrait('canideos', '#223748','#102b35','#81b8cc', '''
<path d="M67 260Q73 211 110 187H207Q247 213 254 260Z" fill="url(#silver)"/>
<path d="M108 175L85 96L88 32L135 76Q161 65 184 75L228 30L235 97L209 177L160 218Z" fill="url(#silver)"/>
<path d="M94 45L103 104L127 83Z M219 46L193 84L224 104Z" fill="#3b5360"/>
<path d="M101 67L109 91L119 84Z M212 64L200 84L217 95Z" fill="#9a8c8b"/>
<path d="M132 81L158 100L184 80L180 115L206 132L196 169L162 184L128 170L114 134L143 115Z" fill="#4f7782"/>
<path d="M105 120L80 143L100 147L83 167L109 167L99 188L125 187L118 210L151 222L160 238L178 221L204 209L198 189L222 190L214 169L237 164L219 149L239 139L217 119L210 151L181 167L160 150L139 167L110 151Z" fill="#c8d5ce"/>
<path d="M117 126L142 131L137 143L121 139Z M177 132L203 125L199 139L184 144Z" fill="#1b323e"/>
<path d="M122 130L138 134L134 139L125 136Z M182 135L198 130L194 137L186 139Z" fill="#efc97c"/>
<path d="M150 141L141 173L159 187L179 172L169 141Z" fill="#dbe1d4"/>
<path d="M142 171Q160 165 179 172L160 185Z" fill="#233c46"/>
<path d="M160 184V195M160 195L146 200M160 195L175 199" fill="none" stroke="#45616a" stroke-width="2"/>
<path d="M109 214L130 231L121 249M205 213L187 231L195 250" fill="none" stroke="#567d84" stroke-width="5"/>
<path d="M116 217L159 237L205 215" fill="none" stroke="#343e40" stroke-width="8"/><path d="M147 235L160 226L174 235L160 252Z" fill="url(#gold)"/>
''')

portrait('insetos', '#26483a','#122b2d','#aace82', '''
<path d="M47 260Q89 230 121 234Q190 238 280 206" fill="none" stroke="#655639" stroke-width="17"/>
<g fill="none" stroke="#71ae7f" stroke-linecap="round"><path d="M135 124L101 105L82 67M187 123L222 104L244 65M126 150L88 158L61 195M196 150L232 159L260 192M132 183L111 208L103 241M188 181L210 209L216 240" stroke-width="9"/><path d="M135 124L101 105L82 67M187 123L222 104L244 65M126 150L88 158L61 195M196 150L232 159L260 192M132 183L111 208L103 241M188 181L210 209L216 240" stroke="#c2d997" stroke-width="2"/></g>
<path d="M119 127Q108 163 126 195Q141 215 159 222Q181 214 195 191Q211 160 199 128Z" fill="#164e4c" stroke="#90b783" stroke-width="2"/>
<path d="M158 124Q128 115 117 149Q113 182 141 204L156 212Z" fill="url(#emerald)"/><path d="M163 125Q192 114 203 149Q207 182 179 204L163 212Z" fill="url(#emerald)"/>
<path d="M158 130L158 204M164 130L164 205" stroke="#172e35" stroke-width="2"/>
<path d="M127 144Q123 169 140 190M181 142Q196 162 181 190" stroke="#d6db99" stroke-width="3" fill="none" opacity=".6"/>
<path d="M130 104Q159 90 191 104L197 130Q157 146 123 128Z" fill="url(#gold)"/>
<path d="M132 104Q128 76 142 67Q161 59 180 69Q193 80 188 104Q161 114 132 104Z" fill="url(#emerald)"/>
<path d="M148 75L143 51L125 28L139 30L158 49L162 23L168 47L187 30L197 30L181 52L177 76Z" fill="#9cc289" stroke="#d5d6a0" stroke-width="1"/>
<ellipse cx="140" cy="88" rx="7" ry="9" fill="#163f40"/><ellipse cx="180" cy="88" rx="7" ry="9" fill="#163f40"/><circle cx="141" cy="85" r="2" fill="#d4f3cc"/><circle cx="179" cy="85" r="2" fill="#d4f3cc"/>
<path d="M151 108L161 116L171 108L166 126L157 129Z" fill="#e0ce85"/>
<g fill="#e8e9b8" opacity=".8"><circle cx="84" cy="109" r="2"/><circle cx="241" cy="127" r="2.5"/><circle cx="63" cy="166" r="1.5"/></g>
''')

portrait('aquaticos', '#164d57','#102c43','#7bc8b9', '''
<path d="M221 116Q258 91 291 81Q268 125 293 162Q250 156 222 139Z" fill="#b7d7c1" stroke="#e7dfae" stroke-width="2"/>
<path d="M247 121L277 96M249 129L278 142M242 132L283 153" stroke="#628e8e" fill="none" stroke-width="2"/>
<path d="M105 103Q129 63 180 62L171 101Z" fill="#d78855"/><path d="M126 157Q149 200 194 193L174 154Z" fill="#e7c991"/>
<path d="M54 130Q86 92 137 91Q189 87 243 128Q200 174 144 174Q91 171 54 143Z" fill="#e6d9b4"/>
<path d="M70 115Q112 101 135 96Q151 114 144 132Q125 148 112 148Q104 126 70 132Z" fill="#c97148"/>
<path d="M163 94Q184 98 205 109L188 132L167 124Z M161 145L186 134L212 148L188 161L170 169Z" fill="#b95c3e"/>
<path d="M90 142Q102 153 117 153Q99 191 78 197Q84 168 90 142Z" fill="#eac89b" stroke="#e6ddba"/>
<path d="M119 139Q140 121 163 121Q152 153 128 164Z" fill="#e9bc82"/><path d="M124 142L147 132M128 148L143 140M131 153L145 144" fill="none" stroke="#ac805e"/>
<path d="M83 109Q93 131 85 153" fill="none" stroke="#8a9d8d" stroke-width="2"/>
<circle cx="72" cy="130" r="8" fill="#26464d"/><circle cx="72" cy="130" r="4" fill="#d1a75e"/><circle cx="72" cy="130" r="2.5" fill="#172b32"/><circle cx="70" cy="128" r="1.4" fill="#fff3d2"/>
<path d="M56 142Q43 144 39 155M57 142Q43 138 31 141" fill="none" stroke="#e0c58f" stroke-width="2"/>
<g fill="none" stroke="#b2ac8d" opacity=".5"><path d="M153 105Q162 114 153 123M165 116Q175 126 166 135M178 110Q187 119 180 127M189 128Q199 137 190 145M202 119Q210 127 204 135M151 145Q159 155 151 163"/></g>
''',ground='water')

portrait('aves', '#303d45','#172b32','#b8c2a1', '''
<path d="M42 245Q133 228 278 238" fill="none" stroke="#625239" stroke-width="14"/>
<path d="M87 212Q77 167 100 118Q119 91 160 97Q210 95 229 135Q245 179 224 217Q197 242 157 236Q114 242 87 212Z" fill="#7f8376"/>
<path d="M104 130Q99 174 119 211L151 231L178 231Q220 198 213 133Z" fill="#c7c2a0"/>
<path d="M92 158Q69 180 83 221L114 222Q101 182 109 153Z M214 153Q243 173 235 220L205 225Q218 183 214 153Z" fill="#5b6b63"/>
<path d="M87 104L82 41L122 66Q158 51 196 65L239 39L230 108Q230 156 197 170L160 184L122 171Q88 153 87 104Z" fill="#8e9180"/>
<path d="M92 56L107 103L131 77Z M230 55L213 105L188 77Z" fill="#455c58"/>
<path d="M105 89Q127 71 151 100L161 120L174 99Q198 69 221 89Q241 120 216 151L185 164L161 145L137 165L107 152Q82 124 105 89Z" fill="#e1d4ac"/>
<path d="M112 93Q139 88 149 111Q158 136 134 146Q110 154 101 132Q94 109 112 93Z M187 94Q211 85 221 110Q229 136 205 145Q183 150 175 128Q168 106 187 94Z" fill="#41534c"/>
<circle cx="125" cy="119" r="19" fill="#ddb66c"/><circle cx="199" cy="119" r="19" fill="#ddb66c"/><circle cx="127" cy="120" r="11" fill="#152d2d"/><circle cx="197" cy="120" r="11" fill="#152d2d"/><circle cx="122" cy="114" r="4" fill="#f7edc9"/><circle cx="192" cy="114" r="4" fill="#f7edc9"/>
<path d="M151 139L161 132L171 139L161 161Z" fill="url(#gold)"/>
<g stroke="#8d947b" stroke-width="3" fill="none"><path d="M124 175L131 184L138 175M150 182L158 192L166 182M179 175L187 184L195 175M134 200L142 210L150 200M165 203L173 213L181 203M145 221L153 228L161 221"/></g>
<path d="M129 231L126 244M137 232L137 244M183 232L180 245M191 230L193 243" stroke="#d1b675" stroke-linecap="round" stroke-width="4"/>
''')

portrait('dragoes', '#35324b','#1d2939','#c49dbb', '''
<path d="M107 159Q72 126 42 64L32 146L59 147L52 177L84 173L83 204L120 195Z" fill="#5b4d73" stroke="#af8d9b" stroke-width="2"/>
<path d="M212 158Q244 119 275 61L292 144L264 145L273 173L241 171L243 204L208 192Z" fill="#5b4d73" stroke="#af8d9b" stroke-width="2"/>
<path d="M44 69L77 143L106 181M42 78L57 146M275 66L245 141L214 184M278 81L263 144" stroke="#b38ba2" opacity=".6" fill="none"/>
<path d="M91 260Q79 216 103 189Q122 167 157 180Q196 167 218 195Q235 221 229 260Z" fill="url(#plum)"/>
<path d="M135 185Q126 212 131 260H193Q197 214 181 182Z" fill="#d2b691"/>
<path d="M133 208H187M130 226H192M131 245H194" stroke="#9c827b" stroke-width="3"/>
<path d="M109 104L94 74L122 82Q128 55 157 59Q189 56 202 82L228 74L213 108L215 142L194 173L162 196L127 176L105 146Z" fill="url(#plum)"/>
<path d="M120 84Q104 57 111 23L137 66M185 66L209 21Q218 53 202 84" fill="url(#gold)"/>
<path d="M118 92L97 96L111 113L91 121L110 133L96 147L120 152M207 94L228 98L213 114L232 123L212 135L228 148L206 153" fill="#a888ac"/>
<path d="M156 61L147 79L160 87L174 77L167 60Z" fill="#d7bd87"/>
<path d="M119 115L145 122L141 138L124 132Z M178 123L204 115L199 133L184 137Z" fill="#283644"/>
<path d="M123 120L141 125L137 132L127 128Z M183 127L200 121L195 130L186 132Z" fill="#b8dfba"/>
<path d="M131 123L134 132M191 124L191 132" stroke="#283a3f" stroke-width="3"/>
<path d="M144 140Q162 129 179 141L192 162Q180 183 162 181Q143 183 131 163Z" fill="#9e88ad"/>
<path d="M137 162Q160 174 186 161" stroke="#4e4c65" stroke-width="2" fill="none"/><path d="M142 165L145 173L150 167M176 166L180 172L182 164" fill="#ede4bb"/>
<ellipse cx="146" cy="152" rx="3" ry="2" fill="#4c4a62"/><ellipse cx="178" cy="152" rx="3" ry="2" fill="#4c4a62"/>
<g fill="#d8b68c" opacity=".6"><path d="M102 220L108 212L113 221L107 229Z M211 221L217 212L224 221L217 230Z"/></g>
''')

portrait('neutros', '#394537','#202e28','#b5bd79', '''
<path d="M72 228Q60 203 82 194L107 199L116 224L107 245H85Z M200 221L219 195Q245 193 246 218L235 245H213Z" fill="#71937a"/>
<path d="M60 210Q46 201 42 185L70 189Z" fill="#6b8e75"/>
<path d="M63 202Q57 117 120 91Q180 72 226 116Q256 153 241 203Q204 228 155 226Q99 227 63 202Z" fill="#3a6f61" stroke="#b8ad6d" stroke-width="5"/>
<path d="M91 130L124 103L150 119L148 159L110 172L83 153Z M155 117L184 101L216 128L221 154L183 171L154 159Z M111 178L148 165L180 176L180 211L150 219L114 208Z" fill="#648d63" stroke="#b4ae71" stroke-width="3"/>
<path d="M72 165L104 179L108 209L75 199Z M188 177L224 162L235 195L188 209Z" fill="#47785e" stroke="#a8a66d" stroke-width="3"/>
<path d="M139 101L149 119L161 105M119 113L127 138L143 147M177 114L188 139L208 143M128 181L145 192L164 183" fill="none" stroke="#b5bc79" opacity=".5" stroke-width="2"/>
<path d="M201 190Q197 163 211 148L216 108Q231 81 255 90Q282 100 278 128L265 162Q278 196 256 218Q235 234 215 222Z" fill="url(#emerald)"/>
<path d="M225 114Q241 98 260 110L270 129Q257 148 235 142Z" fill="#9db582"/>
<circle cx="257" cy="116" r="7" fill="#203e3b"/><circle cx="259" cy="114" r="2" fill="#edf2c2"/>
<path d="M248 142Q261 147 273 135" fill="none" stroke="#2e5950" stroke-width="2"/>
<path d="M207 195Q230 212 257 197" stroke="#d6bc7c" stroke-width="5" fill="none"/>
<path d="M95 230V242M101 228L105 241M219 230V242M228 228L231 241" stroke="#d6cb99" stroke-width="3"/>
<path d="M92 89Q95 67 112 68Q129 74 119 91Z" fill="#9a6e4b"/><path d="M84 71Q104 40 131 64Q127 80 109 81Q91 81 84 71Z" fill="#bba171"/><g fill="#e8d2a0"><circle cx="99" cy="67" r="4"/><circle cx="116" cy="62" r="3"/></g>
''')

tavern = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 450" role="img" aria-label="Uma taverna acolhedora na floresta"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#152a31"/><stop offset="1" stop-color="#345044"/></linearGradient><radialGradient id="light"><stop stop-color="#f5d58a" stop-opacity=".5"/><stop offset="1" stop-color="#e7c77a" stop-opacity="0"/></radialGradient><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#786340"/><stop offset="1" stop-color="#3b3a2b"/></linearGradient><linearGradient id="roof" x2="0" y2="1"><stop stop-color="#67816a"/><stop offset="1" stop-color="#263c32"/></linearGradient><linearGradient id="window" x2="0" y2="1"><stop stop-color="#f7dc91"/><stop offset="1" stop-color="#b3793f"/></linearGradient></defs><path fill="url(#sky)" d="M0 0H1400V450H0Z"/><circle cx="1090" cy="82" r="49" fill="#bdc8a1" opacity=".55"/><circle cx="1070" cy="68" r="48" fill="#22383b"/><g fill="#a5bca1" opacity=".5"><circle cx="170" cy="44" r="2"/><circle cx="390" cy="72" r="1.5"/><circle cx="860" cy="40" r="1.5"/><circle cx="1190" cy="42" r="1.8"/><circle cx="985" cy="135" r="1"/><circle cx="1270" cy="128" r="1.5"/></g><g fill="#203c35"><path d="M0 330L80 89L151 330L199 80L276 331L338 121L408 336L469 84L544 341L600 136L661 335L742 104L816 331L873 110L950 342L1025 159L1090 340L1168 90L1258 340L1329 92L1400 330V450H0Z"/></g><g fill="#142e2b"><path d="M20 0H67L82 183L128 262L104 276L78 235L98 450H43L51 250L2 298L0 264L46 205Z M1292 0H1336L1343 162L1400 121V150L1344 200L1362 450H1301L1313 214L1261 172L1272 148L1317 177Z"/><path d="M160 0H183L180 108L222 147L213 160L177 136L172 337H145L157 137L124 103L137 90L160 112Z"/></g><g fill="#2b483a" opacity=".75"><ellipse cx="84" cy="28" rx="182" ry="80"/><ellipse cx="1302" cy="25" rx="190" ry="84"/></g><circle cx="705" cy="297" r="230" fill="url(#light)"/><path d="M410 409L416 206L973 206L984 409Z" fill="url(#wood)" stroke="#2a3327" stroke-width="8"/><path d="M373 225L490 112L871 108L1018 224Z" fill="url(#roof)" stroke="#29392c" stroke-width="10"/><path d="M399 205L989 204M422 181L960 180M448 158L927 155M472 135L896 132" stroke="#829178" stroke-width="4" opacity=".4"/><path d="M459 117L467 62H510L516 115" fill="#6c6e58"/><path d="M467 65Q449 41 477 20Q492 1 476-15" fill="none" stroke="#89a08d" stroke-width="22" opacity=".12"/><path d="M417 238H979M417 263H979M417 289H979M417 315H979M417 341H979M417 367H979" stroke="#292e24" stroke-width="3" opacity=".4"/><path d="M431 215V408M563 217V408M826 218V407M966 215V409" stroke="#30392a" stroke-width="13"/><path d="M629 406V292Q632 244 692 243Q755 244 758 292V407Z" fill="#202e27" stroke="#a38b57" stroke-width="6"/><path d="M648 405V294Q648 263 693 263Q736 263 738 294V405" fill="#493d2a"/><path d="M668 276V404M693 269V405M719 276V406" stroke="#292c23" stroke-width="3"/><circle cx="721" cy="353" r="5" fill="#d3b263"/><path d="M468 281Q503 257 539 282V346H468Z M851 282Q888 259 924 282V346H851Z" fill="url(#window)" stroke="#303626" stroke-width="7"/><path d="M503 268V348M467 307H539M888 269V348M851 307H924" stroke="#3a3d29" stroke-width="7"/><path d="M455 352H551M840 352H937" stroke="#a58b57" stroke-width="7"/><path d="M582 224V264M805 223V264" stroke="#302f22" stroke-width="3"/><path d="M570 260H594L599 291L582 306L565 291Z M793 260H817L822 291L805 306L788 291Z" fill="url(#window)" stroke="#594e30" stroke-width="5"/><circle cx="582" cy="283" r="58" fill="url(#light)"/><circle cx="805" cy="283" r="58" fill="url(#light)"/><path d="M602 203Q696 188 790 203L784 233Q694 246 610 232Z" fill="#273e30" stroke="#a39a61" stroke-width="3"/><path d="M663 216L675 205L687 215L698 201L711 216L725 207L737 218" fill="none" stroke="#cabd80" stroke-width="3"/><path d="M116 84Q705 280 1284 81" fill="none" stroke="#0f2523" stroke-width="3"/><g fill="#e7c985" stroke="#827344" stroke-width="2"><path d="M230 117V130"/><circle cx="230" cy="137" r="7"/><path d="M366 151V164"/><circle cx="366" cy="171" r="7"/><path d="M505 174V185"/><circle cx="505" cy="192" r="7"/><path d="M892 169V184"/><circle cx="892" cy="191" r="7"/><path d="M1032 145V159"/><circle cx="1032" cy="166" r="7"/><path d="M1171 112V126"/><circle cx="1171" cy="133" r="7"/></g><path d="M0 403Q223 356 453 402Q676 431 936 397Q1156 362 1400 409V450H0Z" fill="#172e27"/><path d="M627 450L654 405H736L778 450Z" fill="#8d8056" opacity=".4"/><g fill="#3c563e"><ellipse cx="352" cy="391" rx="68" ry="40"/><ellipse cx="1047" cy="390" rx="65" ry="34"/><ellipse cx="1104" cy="411" rx="67" ry="34"/></g><g fill="#668060" opacity=".6"><path d="M319 397Q308 366 327 348Q337 373 329 400M352 404Q347 368 367 353Q373 379 364 407M1063 402Q1052 367 1072 352Q1082 378 1074 407"/></g><path d="M375 405V361Q396 350 417 361V406Z" fill="#786443" stroke="#343c2c" stroke-width="4"/><path d="M377 370H415M377 391H416" stroke="#a29462" stroke-width="4"/><g fill="#ced29c" opacity=".6"><circle cx="284" cy="295" r="2"/><circle cx="1107" cy="286" r="2"/><circle cx="1169" cy="333" r="1.5"/><circle cx="208" cy="352" r="2"/><circle cx="1019" cy="236" r="1.5"/></g></svg>'''
(ROOT/'tavern.svg').write_text(tavern, encoding='utf8')
(ROOT/'crest.svg').write_text('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 110"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#f2d497"/><stop offset="1" stop-color="#a78044"/></linearGradient></defs><path d="M50 3L91 20L86 70Q75 91 50 106Q24 91 14 70L9 20Z" fill="#173c32" stroke="url(#g)" stroke-width="3"/><path d="M50 12L82 26L78 68Q68 85 50 96Q31 84 22 68L18 26Z" fill="none" stroke="#b49d63" stroke-opacity=".4"/><path d="M36 60Q34 50 42 47Q50 39 58 48Q68 51 65 62Q65 71 57 71Q50 67 43 72Q34 71 36 60Z" fill="url(#g)"/><ellipse cx="29" cy="46" rx="7" ry="10" transform="rotate(-24 29 46)" fill="url(#g)"/><ellipse cx="43" cy="33" rx="7" ry="10" transform="rotate(-9 43 33)" fill="url(#g)"/><ellipse cx="59" cy="33" rx="7" ry="10" transform="rotate(9 59 33)" fill="url(#g)"/><ellipse cx="73" cy="46" rx="7" ry="10" transform="rotate(24 73 46)" fill="url(#g)"/></svg>''', encoding='utf8')

for p in ROOT.glob('*.svg'):
    ET.parse(p)
    print(p.name, p.stat().st_size)
