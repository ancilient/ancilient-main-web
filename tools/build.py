#!/usr/bin/env python3
"""Builds the static Ancilient site into ../ancilient-site/client from shared templates."""
import pathlib, sys

OUT = pathlib.Path(sys.argv[1])
L = 'assets/logos/'
CONTOUR = '''<svg class="contour" aria-hidden="true" viewBox="0 0 900 900" style="{style}"><g fill="none" stroke="#8C8A82" stroke-width="1"><ellipse cx="450" cy="450" rx="420" ry="300" transform="rotate(-18 450 450)"/><ellipse cx="455" cy="445" rx="360" ry="256" transform="rotate(-13 450 450)"/><ellipse cx="460" cy="440" rx="300" ry="212" transform="rotate(-8 450 450)"/><ellipse cx="466" cy="437" rx="240" ry="168" transform="rotate(-3 450 450)"/><ellipse cx="472" cy="434" rx="180" ry="124" transform="rotate(2 450 450)"/><ellipse cx="477" cy="432" rx="120" ry="82" transform="rotate(7 450 450)"/><ellipse cx="480" cy="430" rx="64" ry="42" transform="rotate(11 450 450)"/></g></svg>'''

def contour(style): return CONTOUR.format(style=style)

NAV = [('index.html', 'Home'), ('about.html', 'About'), ('portfolio.html', 'Portfolio'), ('team.html', 'Team'), ('careers.html', 'Careers'), ('newsroom.html', 'Newsroom')]

def page(fname, title, desc, body, current=None):
    links = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h == (current or fname) else ""}>{t}</a>' for h, t in NAV)
    return f'''<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#0F1110">
<link rel="icon" type="image/png" href="assets/favicon.png">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="topbar"><div class="wrap"><a href="newsroom.html">Newsroom</a><a href="contact.html?topic=investors">Investors</a><a href="careers.html">Careers</a><a href="contact.html">Contact</a></div></div>
<header class="site-header">
<div class="wrap">
<a class="logo" href="index.html" aria-label="Ancilient Technologies home"><img src="{L}ancilient-light.png" alt="Ancilient Technologies" width="900" height="246"></a>
<button class="menu-btn" aria-expanded="false" aria-controls="nav" aria-label="Open menu"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6h16M2 14h16" stroke="currentColor" stroke-width="1.6"/></svg></button>
<nav class="nav" id="nav" aria-label="Main">{links}<a class="btn btn-light" href="contact.html">Contact us</a></nav>
</div>
</header>
<main id="main">
{body}
</main>
<footer class="site-footer">
<div class="wrap">
<div class="foot-top">
<div class="brandcol"><img src="{L}ancilient-light.png" alt="Ancilient Technologies" width="900" height="246"><p style="margin-top:22px;max-width:320px;font-size:15px">Giving people their time back.</p></div>
<div class="foot-cols">
<div><b>Company</b><a href="about.html">About &amp; vision</a><a href="team.html">Team</a><a href="careers.html">Careers</a><a href="newsroom.html">Newsroom</a></div>
<div><b>Portfolio</b><a href="qhopp.html">Qhopp</a><a href="brunchy.html">Brunchy</a><a href="hoverx.html">HoverX</a></div>
<div><b>Contact</b><a href="mailto:connect@ancilient.in">connect@ancilient.in</a><a href="mailto:ceo@ancilient.in">ceo@ancilient.in</a><a href="mailto:careers@ancilient.in">careers@ancilient.in</a><a href="mailto:customer.care@ancilient.in">customer.care@ancilient.in</a><a href="contact.html">All contacts</a></div>
</div>
</div>
<div class="foot-bottom"><span>© <span data-year>2026</span> Ancilient Technologies. Registered office: [Address]</span><span><a href="privacy.html">Privacy</a><a href="privacy.html#terms">Terms</a></span></div>
</div>
</footer>
<script type="importmap">{{"imports":{{"three":"./js/vendor/three.module.min.js"}}}}</script>
<script type="module" src="js/scene3d.js"></script>
<script src="js/site.js" defer></script>
</body>
</html>
'''

def hero_page(eyebrow, h1, lead, extra=''):
    return f'''<section class="page-hero">
{contour("top:-260px;right:-260px;width:900px;height:900px")}
<div class="hero-rings" data-scene="rings" aria-hidden="true"></div>
<div class="wrap" style="position:relative">
<p class="eyebrow rv">{eyebrow}</p>
<h1 class="rv">{h1}</h1>
<p class="lead rv">{lead}</p>{extra}
</div>
</section>'''

VENTURE_CARDS = f'''<div class="grid grid-3">
<a class="card glass rv" href="qhopp.html">
<div class="brand"><span class="word">Qhopp</span></div>
<p class="eyebrow">Healthcare · Hospital pilot</p>
<h3>Hospital visits without the waiting room.</h3>
<p>WhatsApp booking, QR check-in, a live queue on the patient's phone and a voice call before their turn, with a dashboard for hospital staff.</p>
<span class="tlink">Explore Qhopp <span class="arrow">→</span></span>
</a>
<a class="card glass rv" data-delay="100" href="brunchy.html">
<div class="brand"><img src="{L}brunchy-light.png" alt="Brunchy" style="height:58px" width="800" height="172"></div>
<p class="eyebrow">Campus commerce · Launching on campus</p>
<h3>Order food, save time, enjoy your campus life.</h3>
<p>Students order from campus outlets between classes and skip the canteen queue. Vendors receive orders they can plan for.</p>
<span class="tlink">Explore Brunchy <span class="arrow">→</span></span>
</a>
<a class="card glass rv" data-delay="200" href="hoverx.html">
<div class="brand"><img src="{L}hoverx-light.png" alt="HoverX" width="800" height="548"></div>
<p class="eyebrow">Aerial logistics · In development, UAE</p>
<h3>Delivering today, empowering tomorrow.</h3>
<p>Autonomous drone delivery and drone-as-a-service with human oversight, combining aircraft, docking stations and fleet software.</p>
<span class="tlink">Explore HoverX <span class="arrow">→</span></span>
</a>
</div>'''

PRINCIPLES = '''<div class="list-rows">
<div class="rv"><small>01</small><h3>Real people first</h3><p>We pilot with real patients, students and operators before we scale, and we let their feedback set the roadmap.</p></div>
<div class="rv"><small>02</small><h3>Reliable by design</h3><p>Systems are built so one failing part never takes the whole service down. A missed notification should never cancel an appointment.</p></div>
<div class="rv"><small>03</small><h3>Safety and human oversight</h3><p>Automation handles the routine. People stay in control of exceptions, from the hospital front desk to every drone mission.</p></div>
<div class="rv"><small>04</small><h3>Growth that is earned</h3><p>We commercialise only once a product works reliably and repeatably, then expand market by market.</p></div>
</div>'''

CAREERS_BAND = '''<section class="section" style="padding-top:0"><div class="wrap">
<div class="band glass rv">
<div style="flex:1 1 520px;min-width:0"><p class="eyebrow" style="margin-bottom:14px">Careers</p><h2>Build products people feel in their day.</h2><p class="muted" style="margin-top:16px">Engineering, product, design and operations roles across the group.</p></div>
<a class="btn btn-light" href="careers.html">View open roles <span class="arrow">→</span></a>
</div>
</div></section>'''

LEADERS = [('Sreesaran', 'Founder &amp; CEO', 'S'), ('Shreyas', 'Chief Technology Officer', 'S'), ('Jagadish', 'Chief Operating Officer', 'J'), ('Shyam Prakash', 'Director', 'SP')]

def people(*_):
    cards = ''.join(f'''<div class="person rv" data-delay="{i*80}"><div class="monogram glass" aria-hidden="true"><span>{ini}</span></div><b>{n}</b><span>{r}</span></div>''' for i, (n, r, ini) in enumerate(LEADERS))
    return f'<div class="grid grid-4">{cards}</div>'

NEWS = '''<div class="news rv">
<a href="news-brunchy-student-poll.html"><small>Brunchy · Student poll</small><strong>750 students said yes: strong early support for Brunchy on campus</strong></a>
<a href="qhopp.html"><small>Qhopp · Product</small><strong>Inside Qhopp: rethinking the hospital waiting room</strong></a>
<a href="hoverx.html"><small>HoverX · Announcement</small><strong>Introducing HoverX, our autonomous drone delivery venture for the UAE</strong></a>
</div>'''

pages = {}

# ---------- HOME ----------
pages['index.html'] = ('Ancilient Technologies | Giving people their time back',
 'Ancilient Technologies is a technology group building focused businesses in healthcare, campus commerce and aerial logistics.', f'''
<section class="office" data-scene="office" aria-label="A walk through the Ancilient office">
<div class="office-stage">
<div class="office-canvas" aria-hidden="true"></div>
<div class="office-fallback" aria-hidden="true"></div>
<div class="office-dim" aria-hidden="true"></div>
<div class="wrap office-copy">
<div class="chapter chapter-hero" data-range="0,0.12">
<p class="eyebrow" style="color:var(--silver)">Ancilient Technologies</p>
<h1 style="margin-top:22px">Building the systems that give people <span class="serif">their time back.</span></h1>
<p class="lead">A technology group creating focused businesses in healthcare, campus commerce and aerial logistics.</p>
<div class="actions"><a class="btn btn-light" href="portfolio.html">Our businesses</a><a class="btn btn-line" href="about.html">About the group</a></div>
<p class="scroll-hint"><span></span>Scroll to walk through the office</p>
</div>
<div class="chapter panel" data-range="0.12,0.28"><p class="eyebrow">Welcome</p><h2>One company. Focused businesses.</h2><p>Ancilient gives each business direction, capital and shared technology, so it can go deep on one problem: the time people lose waiting.</p></div>
<div class="chapter panel" data-range="0.28,0.46"><p class="eyebrow">Healthcare · Hospital pilot</p><h2>Qhopp</h2><p>Hospital visits without the waiting room. WhatsApp booking, QR check-in, a live queue and a call before your turn.</p><a class="tlink" href="qhopp.html">Explore Qhopp <span class="arrow">→</span></a></div>
<div class="chapter panel" data-range="0.46,0.63"><p class="eyebrow">Campus commerce</p><h2>Brunchy</h2><p>Order food, save time, enjoy your campus life. 750 students said yes in our first campus poll.</p><a class="tlink" href="brunchy.html">Explore Brunchy <span class="arrow">→</span></a></div>
<div class="chapter panel" data-range="0.63,0.80"><p class="eyebrow">Aerial logistics · UAE</p><h2>HoverX</h2><p>Delivering today, empowering tomorrow. Autonomous drone delivery with people supervising every mission.</p><a class="tlink" href="hoverx.html">Explore HoverX <span class="arrow">→</span></a></div>
<div class="chapter panel right" data-range="0.80,1.01"><p class="eyebrow">Our mission</p><h2>Giving people their time back.</h2><p>Three businesses, one promise. Come and build it with us.</p><div class="actions" style="margin-top:22px"><a class="btn btn-light" href="careers.html">Careers</a><a class="btn btn-line" href="contact.html">Contact us</a></div></div>
</div>
<div class="office-progress" aria-hidden="true"><i></i></div>
</div>
</section>

<section class="section"><div class="wrap split">
<div class="side"><p class="eyebrow rv">Who we are</p></div>
<div class="main">
<p class="statement rv">Ancilient is a parent company. We give each of our businesses direction, capital and shared technology, so they can go deep on one problem: <span class="dim">the time people lose waiting.</span></p>
<div class="stats rv"><div><b>3</b><span>Businesses</span></div><div><b>3</b><span>Sectors</span></div><div><b>2</b><span>Markets: India and the UAE</span></div><div><b>1</b><span>Mission</span></div></div>
</div>
</div></section>

<section class="section" style="position:relative;overflow:hidden">
{contour("top:40px;left:50%;margin-left:-700px;width:1400px;height:1400px")}
<div class="orb" aria-hidden="true" style="top:380px;left:12%;width:380px;height:380px;background:#34352F"></div>
<div class="wrap" style="position:relative">
<div class="section-head rv"><h2>Our businesses</h2><p>Independent teams, each focused on one market, sharing the group's technology and standards.</p></div>
{VENTURE_CARDS}
</div></section>

<section class="section"><div class="wrap split">
<div class="side"><div class="sticky"><p class="eyebrow" style="margin-bottom:18px">How we build</p><h2 style="font-size:clamp(38px,4vw,56px)">Standards every Ancilient business shares.</h2></div></div>
<div class="main" style="flex:1.4 1 520px">{PRINCIPLES}</div>
</div></section>

<section class="section alt"><div class="wrap">
<div class="section-head rv"><h2>Leadership</h2><a class="tlink" href="team.html">Meet the team <span class="arrow">→</span></a></div>
{people()}
</div></section>

<section class="section"><div class="wrap">
<div class="section-head rv"><h2>Newsroom</h2><a class="tlink" href="newsroom.html">All news <span class="arrow">→</span></a></div>
{NEWS}
</div></section>
{CAREERS_BAND}''')

# ---------- ABOUT ----------
pages['about.html'] = ('About & vision | Ancilient Technologies',
 'Ancilient Technologies is a parent company building focused ventures that remove waiting from everyday life.', hero_page('About &amp; vision',
 'One group. Focused businesses. <span class="serif">A long view.</span>',
 'Ancilient Technologies builds and runs focused ventures that remove waiting from ordinary life: the hospital lobby, the canteen line, the delivery stuck in traffic.') + f'''
<section class="section"><div class="wrap split">
<div class="side"><p class="eyebrow rv">Why we exist</p></div>
<div class="main"><p class="statement rv">A patient waits for a ten minute consultation. A student spends half a lunch break in a canteen line. A parcel sits in traffic two streets from its door. <span class="dim">We think those minutes belong to people, not to queues.</span></p></div>
</div></section>

<section class="section alt"><div class="wrap">
<div class="grid grid-2">
<div class="card glass rv"><p class="eyebrow">Mission</p><h3 style="font-size:34px">Give people their time back.</h3><p>We build practical technology for the places where people wait most, and we measure ourselves by the time we save them.</p></div>
<div class="card glass rv" data-delay="100"><p class="eyebrow">Vision</p><h3 style="font-size:34px">A group of focused companies, built patiently.</h3><p>Each business goes deep on one market with its own team, while the group provides direction, capital and shared technology.</p></div>
</div>
</div></section>

<section class="section"><div class="wrap split">
<div class="side"><div class="sticky"><p class="eyebrow" style="margin-bottom:18px">How the group works</p><h2 style="font-size:clamp(36px,4vw,52px)">A parent company that lets each venture focus.</h2></div></div>
<div class="main" style="flex:1.4 1 520px"><div class="list-rows">
<div class="rv"><small>Direction</small><h3>Clear strategy for every business</h3><p>Ancilient sets the long-term direction and helps each venture choose where to start and when to grow.</p></div>
<div class="rv"><small>Capital</small><h3>Patient investment</h3><p>We fund pilots, learn from them, and invest further once a product proves itself with real users.</p></div>
<div class="rv"><small>Technology</small><h3>Shared foundations</h3><p>Common engineering standards, infrastructure and know-how, so each team can move faster without starting from zero.</p></div>
<div class="rv"><small>Independence</small><h3>Dedicated teams</h3><p>Every business keeps its own operating team, its own market and its own leadership.</p></div>
</div></div>
</div></section>

<section class="section alt"><div class="wrap">
<div class="section-head rv"><h2>How we build</h2><p>The standards every Ancilient business shares.</p></div>
{PRINCIPLES}
</div></section>

<section class="section"><div class="wrap split" style="align-items:center">
<div class="photo rv" data-label="Team photo: images/team.jpg" style="background-image:url(images/team.jpg);flex:1 1 460px;aspect-ratio:5/4"></div>
<div style="flex:1 1 420px;min-width:0" class="rv"><p class="eyebrow" style="margin-bottom:18px">Where we work</p><h2 style="font-size:clamp(36px,4vw,52px)">Building in India and the UAE.</h2><p class="muted" style="margin-top:20px">Qhopp and Brunchy begin with hospitals and campuses in India. HoverX begins in the UAE, where we are building aerial logistics with the relevant aviation authorities in mind from day one.</p><a class="tlink" href="portfolio.html" style="display:inline-block;margin-top:24px">See our portfolio <span class="arrow">→</span></a></div>
</div></section>
{CAREERS_BAND}''')

# ---------- PORTFOLIO ----------
pages['portfolio.html'] = ('Portfolio | Ancilient Technologies',
 'Qhopp, Brunchy and HoverX: the businesses of Ancilient Technologies.', hero_page('Portfolio', 'Three businesses. <span class="serif">One promise.</span>',
 'Each business has its own team and market. All of them start from the same question: where are people losing time?') + f'''
<section class="section" style="position:relative;overflow:hidden">
<div class="orb" aria-hidden="true" style="top:200px;left:8%;width:360px;height:360px;background:#34352F"></div>
<div class="wrap" style="position:relative">{VENTURE_CARDS}</div></section>

<section class="section alt"><div class="wrap">
<div class="section-head rv"><h2>At a glance</h2><p>Where each business is today and what comes next.</p></div>
<div class="table-wrap rv"><table class="plain">
<thead><tr><th>Business</th><th>Sector</th><th>Market</th><th>Stage</th><th>Next</th></tr></thead>
<tbody>
<tr><td><b>Qhopp</b></td><td>Healthcare operations</td><td>India</td><td>Hospital pilot (V1)</td><td>Automation layer (V2): website assistant, automated rescheduling, smarter queue progression</td></tr>
<tr><td><b>Brunchy</b></td><td>Campus commerce</td><td>India</td><td>Launching on a first campus</td><td>Validate with students and vendors, then expand to more colleges</td></tr>
<tr><td><b>HoverX</b></td><td>Aerial logistics</td><td>UAE</td><td>Simulation and fleet software</td><td>Prototype aircraft, controlled flight testing, then a small approved pilot</td></tr>
</tbody></table></div>
</div></section>

<section class="section"><div class="wrap split" style="align-items:center">
<div style="flex:1 1 520px;min-width:0" class="rv"><p class="eyebrow" style="margin-bottom:18px">Partner with us</p><h2 style="font-size:clamp(36px,4vw,52px)">Hospitals, campuses and logistics partners.</h2><p class="muted" style="margin-top:20px">If you run a hospital, a campus food outlet or a business that moves time-sensitive goods, we would like to hear from you.</p></div>
<a class="btn btn-light rv" href="contact.html?topic=partnerships">Talk to partnerships <span class="arrow">→</span></a>
</div></section>''')

# ---------- VENTURE PAGES ----------
def venture(fname, name, title, desc, logo_html, eyebrow, h1, lead, visual, steps_title, steps, more, cta_topic):
    st = ''.join(f'<div class="step glass rv"><small>{a}</small><h3>{b}</h3><p>{c}</p></div>' for a, b, c in steps)
    pages[fname] = (title, desc, f'''
<section class="page-hero">
{contour("top:-260px;right:-260px;width:900px;height:900px")}
<div class="hero-rings" data-scene="rings" aria-hidden="true"></div>
<div class="wrap split" style="position:relative;align-items:center">
<div style="flex:1.3 1 520px;min-width:0">
<p class="eyebrow rv"><a href="portfolio.html">Portfolio</a> · {eyebrow}</p>
<div class="rv" style="margin-top:26px">{logo_html}</div>
<h1 class="rv" style="font-size:clamp(40px,5vw,72px)">{h1}</h1>
<p class="lead rv">{lead}</p>
</div>
<div class="rv" style="flex:1 1 340px;min-width:0;display:flex;justify-content:center">{visual}</div>
</div>
</section>
<section class="section"><div class="wrap showcase">
<div class="pin"><div><p class="eyebrow" style="margin-bottom:18px">How it works</p><h2 style="font-size:clamp(36px,4vw,56px)">{steps_title}</h2></div></div>
<div class="steps">{st}</div>
</div></section>
{more}
<section class="section" style="padding-top:0"><div class="wrap"><div class="band glass rv">
<div style="flex:1 1 520px;min-width:0"><h2>Interested in {name}?</h2><p class="muted" style="margin-top:14px">Partnerships, pilots and press enquiries are welcome.</p></div>
<a class="btn btn-light" href="contact.html?topic={cta_topic}">Get in touch <span class="arrow">→</span></a>
</div></div></section>''')

PHONE = '''<div class="phone" aria-label="Illustration of the Qhopp live queue screen" role="img">
<small>General OPD · Live</small>
<p style="margin-top:14px;font-size:15px;color:#6E6A62">Now serving</p>
<p class="big">A·21</p>
<div class="tok"><small>Your token</small><p style="margin-top:4px;font-size:26px;font-weight:600">A·24 · 3 ahead</p></div>
<p style="margin-top:14px;font-size:14px;line-height:1.45;color:#4A4742">We will call you before your turn.</p>
</div>'''

venture('qhopp.html', 'Qhopp', 'Qhopp | Ancilient Technologies', 'Qhopp is a healthcare queue and appointment platform: WhatsApp booking, QR check-in, live queues and voice-call alerts.',
 '<p style="font-size:56px;font-weight:700;letter-spacing:-.04em;margin-bottom:10px">Qhopp</p>', 'Healthcare',
 'Hospital visits without <span class="serif">the waiting room.</span>',
 'Qhopp makes outpatient visits predictable for patients and easier to run for hospital staff, with simple, reliable workflow automation.',
 PHONE, 'From booking to consultation, without the crowd.',
 [('01 · Book', 'Book on WhatsApp', 'Patients book an appointment in a familiar chat and get an instant confirmation.'),
  ('02 · Arrive', 'QR check-in', 'A QR code checks the patient in and opens a live status page. No forms at the counter.'),
  ('03 · Wait anywhere', 'Live queue on your phone', 'Patients see the current number and how many people are ahead, wherever they are.'),
  ('04 · Get called', 'A voice call before your turn', 'An automated call arrives shortly before the patient is due, so nobody misses their slot.'),
  ('05 · Run the day', 'One dashboard for staff', 'Nurses and front desk teams manage appointments, check-ins and doctor-wise queues, with manual override always available.')],
 '''<section class="section alt"><div class="wrap">
<div class="section-head rv"><h2>Roadmap</h2><p>We start simple and reliable, then automate what proves repetitive.</p></div>
<div class="grid grid-2">
<div class="card glass rv"><span class="tag" style="align-self:flex-start">V1 · Hospital pilot</span><h3>Workflow automation</h3><p>WhatsApp booking, QR check-in, live queue, reminders, voice-call alerts, staff dashboard, doctor-wise queues, records and basic reporting.</p></div>
<div class="card glass rv" data-delay="100"><span class="tag" style="align-self:flex-start">V2 · Next</span><h3>Automation layer</h3><p>A website assistant for common questions, automated rescheduling and cancellations, and smarter queue progression, always with human override.</p></div>
</div></div></section>''', 'partnerships')

venture('brunchy.html', 'Brunchy', 'Brunchy | Ancilient Technologies', 'Brunchy is campus food ordering for college students: order between classes and skip the canteen queue.',
 f'<img class="v-logo" src="{L}brunchy-light.png" alt="Brunchy" width="800" height="172" style="max-width:340px;margin-bottom:22px">', 'Campus commerce',
 'Order food, save time, <span class="serif">enjoy your campus life.</span>',
 'Brunchy makes campus food ordering effortless and gives students their valuable time back, starting on one campus.',
 f'<img src="{L}brunchy-mark.png" alt="" width="522" height="448" style="width:300px;height:auto">', 'Lunch breaks are for living, not queuing.',
 [('01 · Explore', 'See what is open', 'Browse menus from participating campus outlets in one place.'),
  ('02 · Order', 'Order between classes', 'Place an order digitally in seconds, without leaving your seat.'),
  ('03 · Collect', 'Pick up when it is ready', 'Skip the crowded counter and spend your break with friends.'),
  ('04 · For vendors', 'Orders you can plan for', 'Outlets receive digital orders, serve faster and manage peak hours with less chaos.')],
 '''<section class="section alt"><div class="wrap">
<div class="section-head rv"><h2>Who it is for</h2></div>
<div class="grid grid-3">
<div class="card glass rv"><p class="eyebrow">Students</p><h3>Spend less time waiting and more time enjoying campus life.</h3></div>
<div class="card glass rv" data-delay="100"><p class="eyebrow">Vendors</p><h3>Access digital orders and a smoother experience for customers.</h3></div>
<div class="card glass rv" data-delay="200"><p class="eyebrow">Institutions</p><h3>Support a more organised, convenient campus food ecosystem.</h3></div>
</div></div></section>''', 'partnerships')

venture('hoverx.html', 'HoverX', 'HoverX | Ancilient Technologies', 'HoverX is an Ancilient venture building autonomous drone delivery and drone-as-a-service, starting in the UAE.',
 f'<img class="v-logo" src="{L}hoverx-light.png" alt="HoverX: Delivering today, empowering tomorrow" width="800" height="548" style="max-width:260px;margin-bottom:22px">', 'Aerial logistics · UAE',
 'Delivering today, <span class="serif">empowering tomorrow.</span>',
 'HoverX is building autonomous, remotely supervised drone delivery: aircraft, docking stations, fleet software and human oversight designed as one system.',
 '<div class="photo" data-label="Drone photo: images/hoverx.jpg" style="background-image:url(images/hoverx.jpg);width:100%;max-width:440px;aspect-ratio:4/5"></div>',
 'From request to delivery, coordinated end to end.',
 [('01 · Request', 'A delivery request arrives', 'Customers and enterprise partners request deliveries through an app or API.'),
  ('02 · Validate', 'Checked before take-off', 'Payload, distance, airspace restrictions, aircraft and battery state are all verified.'),
  ('03 · Fly', 'Approved, monitored flight', 'The drone flies an approved route while telemetry and aircraft health are watched live.'),
  ('04 · Return', 'Dock, recharge, ready', 'After delivery the drone returns to a station to recharge or swap batteries for the next mission.'),
  ('05 · Oversee', 'People supervise exceptions', 'Remote operators monitor missions and intervene according to approved procedures.')],
 '''<section class="section alt"><div class="wrap">
<div class="section-head rv"><h2>Development roadmap</h2><p>From simulation to approved commercial operations, in that order.</p></div>
<div class="table-wrap rv"><table class="plain"><tbody>
<tr><th>Phase 1</th><td>Simulation, fleet software and mission orchestration</td></tr>
<tr><th>Phase 2</th><td>Prototype aircraft and subsystem testing</td></tr>
<tr><th>Phase 3</th><td>Controlled flight, autonomy, docking and battery testing</td></tr>
<tr><th>Phase 4</th><td>Small approved pilot with human oversight</td></tr>
<tr><th>Phase 5</th><td>Commercial fleet and station expansion</td></tr>
<tr><th>Phase 6</th><td>International expansion through local operations and partnerships</td></tr>
</tbody></table></div>
<p class="muted rv" style="margin-top:28px;font-size:15px">Every deployment will comply with the aviation and unmanned-aircraft requirements of the jurisdiction it operates in.</p>
</div></section>''', 'partnerships')

# ---------- TEAM ----------
pages['team.html'] = ('Team | Ancilient Technologies', 'The people building Ancilient Technologies and its businesses.',
 hero_page('Team', 'The people behind <span class="serif">the time we save.</span>', 'A small group of builders, operators and problem solvers working across healthcare, campus commerce and aerial logistics.') + f'''
<section class="section"><div class="wrap">
<div class="section-head rv"><h2>Leadership</h2></div>
{people(3)}
</div></section>
<section class="section alt"><div class="wrap">
<div class="section-head rv"><h2>Venture teams</h2><p>Each business has its own dedicated team.</p></div>
<div class="grid grid-3">
<div class="card glass rv"><p class="eyebrow">Qhopp</p><h3>[Team lead name]</h3><p>[Role and one line about the team]</p></div>
<div class="card glass rv" data-delay="100"><p class="eyebrow">Brunchy</p><h3>[Team lead name]</h3><p>[Role and one line about the team]</p></div>
<div class="card glass rv" data-delay="200"><p class="eyebrow">HoverX</p><h3>[Team lead name]</h3><p>[Role and one line about the team]</p></div>
</div></div></section>
<section class="section"><div class="wrap split" style="align-items:center">
<div class="photo rv" data-label="Team at work: images/team.jpg" style="background-image:url(images/team.jpg);flex:1 1 460px;aspect-ratio:5/4"></div>
<div style="flex:1 1 420px;min-width:0" class="rv"><p class="eyebrow" style="margin-bottom:18px">How we work</p><h2 style="font-size:clamp(36px,4vw,52px)">Close to the people we build for.</h2><p class="muted" style="margin-top:20px">We spend time in hospital corridors and campus canteens before we write code, and we measure our work by the time it gives back.</p></div>
</div></section>
{CAREERS_BAND}''')

# ---------- CAREERS ----------
pages['careers.html'] = ('Careers | Ancilient Technologies', 'Join Ancilient Technologies and build products people feel in their day.',
 hero_page('Careers', 'Work on problems people <span class="serif">feel every day.</span>', 'Join a group building practical technology for hospitals, campuses and the last mile.',
 '<div class="rv" style="margin-top:36px"><a class="btn btn-light" href="#roles">See open roles</a></div>') + '''
<section class="section"><div class="wrap">
<div class="section-head rv"><h2>Why Ancilient</h2></div>
<div class="grid grid-3">
<div class="card glass rv"><p class="eyebrow">Impact</p><h3>Your work shows up in someone's day.</h3><p>Shorter waits for patients, longer breaks for students, faster deliveries for businesses.</p></div>
<div class="card glass rv" data-delay="100"><p class="eyebrow">Range</p><h3>Three sectors, one group.</h3><p>Healthcare, campus commerce and aerial logistics, with room to grow across them.</p></div>
<div class="card glass rv" data-delay="200"><p class="eyebrow">Ownership</p><h3>Small teams, real responsibility.</h3><p>Early-stage businesses where your decisions matter from the first week.</p></div>
</div></div></section>
<section class="section alt" id="roles"><div class="wrap split">
<div class="side"><div class="sticky"><p class="eyebrow" style="margin-bottom:18px">Open roles</p><h2 style="font-size:clamp(36px,4vw,52px)">Teams we hire for.</h2></div></div>
<div class="main" style="flex:1.4 1 520px"><div class="list-rows">
<div class="rv"><small>Engineering</small><h3>Backend, mobile, web and embedded</h3><p>[List current openings here, or link to your job board.]</p></div>
<div class="rv"><small>Product &amp; design</small><h3>Product managers and designers</h3><p>[List current openings here.]</p></div>
<div class="rv"><small>Operations</small><h3>Hospital, campus and flight operations</h3><p>[List current openings here.]</p></div>
<div class="rv"><small>Don't see your role?</small><h3>Jobs and internships</h3><p>Send your CV and a few lines about what you want to build to <a class="tlink" href="mailto:careers@ancilient.in">careers@ancilient.in</a>.</p></div>
</div></div>
</div></section>
<section class="section"><div class="wrap">
<div class="section-head rv"><h2>How we hire</h2></div>
<div class="grid grid-4">
<div class="card glass rv"><small class="muted">Step 1</small><h3>Apply</h3><p>Send your CV or portfolio.</p></div>
<div class="card glass rv" data-delay="80"><small class="muted">Step 2</small><h3>Conversation</h3><p>A first call about you and the role.</p></div>
<div class="card glass rv" data-delay="160"><small class="muted">Step 3</small><h3>Work sample</h3><p>A practical task close to the real job.</p></div>
<div class="card glass rv" data-delay="240"><small class="muted">Step 4</small><h3>Meet the team</h3><p>Meet the people you would work with.</p></div>
</div></div></section>''')

# ---------- NEWSROOM ----------
art = f'''<a class="card glass rv hover" href="news-brunchy-student-poll.html" style="grid-column:1/-1;flex-direction:row;flex-wrap:wrap;gap:40px;align-items:center">
<div style="flex:1 1 420px;min-width:0;display:flex;flex-direction:column;gap:18px"><p class="eyebrow">Brunchy · Student poll · Featured</p><h3 style="font-size:clamp(30px,3.4vw,44px)">750 students said yes: strong early support for Brunchy on campus</h3><p>When we asked Sathyabama students on Instagram whether they wanted a faster way to order campus food, the answer was overwhelming.</p><span class="tlink">Read the story <span class="arrow">→</span></span></div>
<div style="flex:1 1 340px;min-width:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
<div style="border:1px solid var(--line);border-radius:14px;padding:22px"><b style="display:block;font-size:52px;letter-spacing:-.04em;line-height:1">750</b><span class="muted" style="font-size:14px">voted yes in the poll</span></div>
<div style="border:1px solid var(--line);border-radius:14px;padding:22px"><b style="display:block;font-size:52px;letter-spacing:-.04em;line-height:1">10</b><span class="muted" style="font-size:14px">voted no</span></div>
<div style="border:1px solid var(--line);border-radius:14px;padding:22px"><b style="display:block;font-size:52px;letter-spacing:-.04em;line-height:1">140</b><span class="muted" style="font-size:14px">said yes in comments</span></div>
<div style="border:1px solid var(--line);border-radius:14px;padding:22px"><b style="display:block;font-size:52px;letter-spacing:-.04em;line-height:1">1</b><span class="muted" style="font-size:14px">said no in comments</span></div>
</div></a>
<a class="card glass rv hover" href="qhopp.html"><div style="height:120px;display:flex;align-items:center"><span style="font-size:46px;font-weight:700;letter-spacing:-.04em">Qhopp</span></div><p class="eyebrow">Qhopp · Product</p><h3>Inside Qhopp: rethinking the hospital waiting room</h3><p>WhatsApp booking, QR check-in, a live queue and a call before your turn. How Qhopp takes the wait out of outpatient visits.</p><span class="tlink">Read more <span class="arrow">→</span></span></a>
<a class="card glass rv hover" data-delay="100" href="hoverx.html"><div style="height:120px;display:flex;align-items:center"><img src="{L}hoverx-light.png" alt="" width="800" height="548" style="height:110px;width:auto"></div><p class="eyebrow">HoverX · Announcement</p><h3>Introducing HoverX</h3><p>Our autonomous drone delivery and drone-as-a-service venture, starting in the UAE and built around safety and human oversight.</p><span class="tlink">Read more <span class="arrow">→</span></span></a>
<a class="card glass rv hover" data-delay="200" href="about.html"><div style="height:120px;display:flex;align-items:center"><img src="{L}ancilient-light.png" alt="" width="900" height="246" style="height:44px;width:auto"></div><p class="eyebrow">Ancilient · Company</p><h3>Why we are building a company around time</h3><p>One parent company, three focused businesses and a single mission: give people their time back.</p><span class="tlink">Read more <span class="arrow">→</span></span></a>'''
pages['newsroom.html'] = ('Newsroom | Ancilient Technologies', 'News, announcements and stories from Ancilient Technologies and its businesses.',
 hero_page('Newsroom', 'News and <span class="serif">notes on time.</span>', 'Announcements, product updates and stories from across the group.') + f'''
<section class="section"><div class="wrap"><div class="grid grid-3">{art}</div></div></section>
<section class="section" style="padding-top:0"><div class="wrap"><div class="band glass rv">
<div style="flex:1 1 520px;min-width:0"><h2>Press enquiries</h2><p class="muted" style="margin-top:14px">For interviews, logos and brand assets, contact our press team.</p></div>
<a class="btn btn-light" href="mailto:connect@ancilient.in">connect@ancilient.in</a>
</div></div></section>''')


# ---------- NEWS ARTICLE ----------
pages['news-brunchy-student-poll.html'] = ('750 students said yes: early support for Brunchy | Ancilient Technologies',
 'In an Instagram poll, 750 Sathyabama students voted yes to Brunchy, the campus food ordering app from Ancilient Technologies.', f'''
<section class="page-hero">
{contour("top:-260px;right:-260px;width:900px;height:900px")}
<div class="hero-rings" data-scene="rings" aria-hidden="true"></div>
<div class="wrap" style="position:relative">
<p class="eyebrow rv"><a href="newsroom.html">Newsroom</a> · Brunchy</p>
<h1 class="rv" style="font-size:clamp(40px,5.4vw,76px)">750 students said yes: <span class="serif">strong early support for Brunchy.</span></h1>
<p class="lead rv">Students at Sathyabama made it clear they want a faster way to get campus food.</p>
</div>
</section>
<section class="section"><div class="wrap split">
<div class="side"><div class="sticky">
<img src="{L}brunchy-light.png" alt="Brunchy" width="800" height="172" style="max-width:240px;height:auto">
<div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:40px">
<div><b>750</b><span>Yes votes in the poll</span></div><div><b>10</b><span>No votes in the poll</span></div>
<div><b>140</b><span>Yes in the comments</span></div><div><b>1</b><span>No in the comments</span></div>
</div></div></div>
<div class="main prose" style="flex:1.6 1 520px">
<p class="statement rv" style="font-size:clamp(24px,2.6vw,34px);color:var(--text)">Before building Brunchy, we wanted to hear directly from the students it is meant for. So we asked them.</p>
<h2>What we asked</h2>
<p>We ran a poll on Instagram asking Sathyabama students whether they would use Brunchy, an app to order food from campus outlets and skip the canteen queue.</p>
<h2>What students said</h2>
<p>750 students voted yes and 10 voted no. In the comments, 140 students said yes and 1 said no.</p>
<p>For a team that started with a simple observation, that students lose a large part of their short breaks standing in line, it was a clear signal that the problem is real and widely felt.</p>
<h2>What it means</h2>
<p>A poll is not a launch, and we treat it as an early signal rather than proof. It tells us where to start: with the students and campus food vendors at Sathyabama, building an ordering experience that is fast, simple and practical.</p>
<p>Brunchy's mission stays the same: make campus food ordering effortless and give students their valuable time back.</p>
<h2>What comes next</h2>
<p>Next, we are preparing to bring Brunchy to students and campus food outlets. We will share updates here as it rolls out.</p>
<p style="margin-top:36px"><a class="tlink" href="brunchy.html">Learn more about Brunchy <span class="arrow">→</span></a></p>
</div>
</div></section>
<section class="section" style="padding-top:0"><div class="wrap"><div class="band glass rv">
<div style="flex:1 1 520px;min-width:0"><h2>Run a campus food outlet?</h2><p class="muted" style="margin-top:14px">We would like to bring your menu to students on Brunchy.</p></div>
<a class="btn btn-light" href="contact.html?topic=brunchy">Talk to us <span class="arrow">→</span></a>
</div></div></section>''')

# ---------- CONTACT ----------
pages['contact.html'] = ('Contact | Ancilient Technologies', 'Contact Ancilient Technologies: general enquiries, partnerships, careers and press.',
 hero_page('Contact', 'Let us <span class="serif">talk.</span>', 'Tell us what you are working on and we will route your message to the right team.') + '''
<section class="section"><div class="wrap split">
<div style="flex:1 1 360px;min-width:0">
<p class="eyebrow rv" style="margin-bottom:22px">Departments</p>
<div class="dept" style="grid-template-columns:1fr">
<a class="glass rv" href="mailto:connect@ancilient.in"><small>General enquiries</small><span>connect@ancilient.in</span></a>
<a class="glass rv" href="mailto:ceo@ancilient.in"><small>Clients, major partnerships &amp; investors</small><span>ceo@ancilient.in</span></a>
<a class="glass rv" href="mailto:coo@ancilient.in"><small>HR, partnerships &amp; client deals</small><span>coo@ancilient.in</span></a>
<a class="glass rv" href="mailto:careers@ancilient.in"><small>Careers &amp; internships</small><span>careers@ancilient.in</span></a>
<a class="glass rv" href="mailto:customer.care@ancilient.in"><small>Customer care</small><span>customer.care@ancilient.in</span></a>
<a class="glass rv" href="mailto:admin@ancilient.in"><small>Administration</small><span>admin@ancilient.in</span></a>
</div>
<p class="muted rv" style="margin-top:28px;font-size:15px">Registered office: [Address]</p>
</div>
<div style="flex:1.6 1 520px;min-width:0">
<form id="lead-form" class="form card glass rv" action="/server/leads/lead" method="post" novalidate>
<h2 style="font-size:32px">Send us a message</h2>
<div class="row">
<div><label for="f-name">Full name *</label><input id="f-name" name="name" autocomplete="name" required maxlength="120"></div>
<div><label for="f-email">Work email *</label><input id="f-email" name="email" type="email" autocomplete="email" required maxlength="160"></div>
</div>
<div class="row">
<div><label for="f-org">Organisation</label><input id="f-org" name="organisation" autocomplete="organization" maxlength="160"></div>
<div><label for="f-topic">Topic</label><select id="f-topic" name="topic">
<option value="general">General enquiry</option><option value="partnerships">Partnerships</option><option value="investors">Investors</option><option value="careers">Careers &amp; internships</option><option value="customer-care">Customer care</option><option value="press">Press</option><option value="qhopp">Qhopp</option><option value="brunchy">Brunchy</option><option value="hoverx">HoverX</option>
</select></div>
</div>
<div><label for="f-msg">Message *</label><textarea id="f-msg" name="message" required maxlength="4000"></textarea></div>
<div class="hp" aria-hidden="true"><label for="f-web">Website</label><input id="f-web" name="website" tabindex="-1" autocomplete="off"></div>
<label class="check"><input type="checkbox" name="consent" value="yes" required> I agree that Ancilient may store my details to reply to this message, as described in the <a class="tlink" href="privacy.html">privacy notice</a>.</label>
<div style="display:flex;flex-wrap:wrap;align-items:center;gap:18px"><button class="btn btn-light" type="submit">Send message <span class="arrow">→</span></button><p class="form-status" role="status" aria-live="polite"></p></div>
</form>
</div>
</div></section>
<script>(function(){var t=new URLSearchParams(location.search).get('topic');var s=document.getElementById('f-topic');if(t&&s&&s.querySelector('option[value="'+t+'"]'))s.value=t;})();</script>''')

# ---------- PRIVACY ----------
pages['privacy.html'] = ('Privacy & terms | Ancilient Technologies', 'Privacy notice and website terms for Ancilient Technologies.',
 hero_page('Legal', 'Privacy &amp; terms', 'Placeholder text. Have this page reviewed by your legal adviser before launch.') + '''
<section class="section"><div class="wrap prose">
<h2>What we collect</h2><p>When you use our contact form we collect your name, email address, organisation (optional), topic and message, so that we can reply to you.</p>
<h2>How we use it</h2><p>We use these details only to respond to your enquiry and to keep a record of our correspondence. We do not sell your information.</p>
<h2>Where it is stored</h2><p>Form submissions are stored securely on our hosting provider's infrastructure. [Confirm data location and retention period.]</p>
<h2>Your rights</h2><p>You can ask us to access, correct or delete your details at any time by writing to <a class="tlink" href="mailto:admin@ancilient.in">admin@ancilient.in</a>.</p>
<h2 id="terms">Website terms</h2><p>[Add website terms of use.]</p>
<p style="margin-top:40px">Last updated: [Date]</p>
</div></section>''')

for fname, (title, desc, body) in pages.items():
    cur = 'portfolio.html' if fname in ('qhopp.html', 'brunchy.html', 'hoverx.html') else ('newsroom.html' if fname.startswith('news-') else fname)
    body = body.replace('class="card glass', 'class="card glass tilt')
    (OUT / fname).write_text(page(fname, title, desc, body, cur), encoding='utf-8')
print('built', len(pages), 'pages')
