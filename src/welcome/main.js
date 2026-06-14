import iconUrl from '../assets/icon.png'
import waterBgUrl from '../assets/backyard_background.mp4'
import { initAutoPlay } from '../demos/after-site.js'
import './styles/welcome.css'

// ── Favicon ───────────────────────────────────────────────
if (!document.querySelector('link[data-app-favicon]')) {
  const fav = document.createElement('link')
  fav.rel = 'icon'
  fav.type = 'image/png'
  fav.href = iconUrl
  fav.dataset.appFavicon = ''
  document.head.appendChild(fav)
}

// ── ROI data by Q4 revenue tier ───────────────────────────
const ROI_DATA = {
  'under-5k': {
    clientValue: '$4,000',
    low:  '$16,000',
    high: '$32,000',
    tierCopy: 'Even at $4,000 per project, 4 new clients is $16,000 back in your pocket this season.',
  },
  '5k-10k': {
    clientValue: '$7,500',
    low:  '$30,000',
    high: '$60,000',
    tierCopy: 'At $7,500 per project, 4 new clients puts $30,000 back into your business.',
  },
  '10k-20k': {
    clientValue: '$15,000',
    low:  '$60,000',
    high: '$120,000',
    tierCopy: 'At $15,000 per project, you break even on your investment with a single new client.',
  },
  '20k-plus': {
    clientValue: '$25,000+',
    low:  '$100,000',
    high: '$200,000',
    tierCopy: 'At $25,000+ per project, your website pays for itself before the second client even calls.',
  },
}

const DEFAULT_ROI = ROI_DATA['5k-10k']

// ── Step machine ──────────────────────────────────────────
const steps = ['hero', 'quiz', 'result', 'offer', 'buy']
const stepEls = {}
steps.forEach((id) => {
  stepEls[id] = document.querySelector(`[data-step="${id}"]`)
})

let offerDemoStarted = false

function showStep(id) {
  steps.forEach((s) => {
    const el = stepEls[s]
    if (!el) return
    if (s === id) {
      el.removeAttribute('hidden')
      requestAnimationFrame(() => {
        el.classList.add('wl-step--entering')
        el.addEventListener('animationend', () => el.classList.remove('wl-step--entering'), { once: true })
      })
      window.scrollTo({ top: 0, behavior: 'instant' })
      if (id === 'offer' && !offerDemoStarted) {
        offerDemoStarted = true
        requestAnimationFrame(initAutoPlay)
      }
    } else {
      el.setAttribute('hidden', '')
      el.classList.remove('wl-step--entering')
    }
  })
}

// ── Quiz state ────────────────────────────────────────────
const answers = {}
let currentQuizStep = 1
const TOTAL_QUIZ_STEPS = 5

const quizStepPanels = document.querySelectorAll('[data-quiz-step]')
const progressFill   = document.getElementById('quizProgressFill')
const progressLabel  = document.getElementById('quizProgressLabel')
const backBtn        = document.getElementById('quizBack')

function setQuizStep(n) {
  currentQuizStep = n

  quizStepPanels.forEach((el) => {
    const stepNum = parseInt(el.dataset.quizStep, 10)
    if (stepNum === n) {
      el.removeAttribute('hidden')
      requestAnimationFrame(() => {
        el.classList.add('wl-quiz__step--entering')
        el.addEventListener('animationend', () => el.classList.remove('wl-quiz__step--entering'), { once: true })
      })
    } else {
      el.setAttribute('hidden', '')
    }
  })

  const pct = Math.round((n / TOTAL_QUIZ_STEPS) * 100)
  progressFill.style.width = `${pct}%`
  progressLabel.textContent = `Question ${n} of ${TOTAL_QUIZ_STEPS}`
  backBtn.toggleAttribute('hidden', n <= 1)
}

function handleOptionSelect(optionBtn) {
  const field = optionBtn.closest('[data-quiz-field]').dataset.quizField
  const value = optionBtn.dataset.value

  optionBtn.closest('[data-quiz-field]').querySelectorAll('.wl-quiz__option').forEach((o) => {
    o.classList.remove('wl-quiz__option--selected')
  })
  optionBtn.classList.add('wl-quiz__option--selected')

  answers[field] = value
  sessionStorage.setItem('wl-quiz-answers', JSON.stringify(answers))

  setTimeout(() => {
    if (currentQuizStep < TOTAL_QUIZ_STEPS) {
      setQuizStep(currentQuizStep + 1)
    } else {
      buildResultPage()
      showStep('result')
    }
  }, 280)
}

function restoreAnswers() {
  const saved = sessionStorage.getItem('wl-quiz-answers')
  if (!saved) return
  try { Object.assign(answers, JSON.parse(saved)) } catch (_) { /* ignore */ }
}

// ── Result page builder ───────────────────────────────────
function buildResultPage() {
  const roi = ROI_DATA[answers.revenue] || DEFAULT_ROI

  // ── Headline + eyebrow + sub ────────────────────────────
  const headlineEl = document.getElementById('resultHeadline')
  const subEl      = document.getElementById('resultSub')
  const eyebrowEl  = document.getElementById('resultEyebrow')

  if (answers.diy === 'very-likely' && answers.google === 'page-one') {
    eyebrowEl.textContent = "You're ahead of most"
    headlineEl.innerHTML  = `You could handle this yourself —<br><em>but here's what's worth knowing.</em>`
    subEl.textContent     = "You've got the skills and the Google presence. Here's where owner-operators still leave money on the table."
  } else if (answers.diy === 'not-a-chance' || answers.diy === 'no-time') {
    eyebrowEl.textContent = "Good news"
    headlineEl.innerHTML  = `It makes a lot of sense<br><em>for us to build this for you.</em>`
    subEl.textContent     = "You already know you don't want to deal with this. Here's exactly what we'd take off your plate."
  } else {
    eyebrowEl.textContent = "Good news"
    headlineEl.innerHTML  = `It makes a lot of sense<br><em>for us to build this for you.</em>`
    subEl.textContent     = "Here's what your answers actually tell us."
  }

  // ── Answer chips ───────────────────────────────────────
  const CHIP_DATA = {
    google: {
      'page-one':      { icon: '✓', label: 'On Google page one' },
      'not-page-one':  { icon: '↓', label: 'Not on page one yet' },
      'have-listing':  { icon: '~', label: 'Listing — never checked ranking' },
      'not-showing':   { icon: '✗', label: 'Not showing up on Google' },
    },
    delay: {
      'few-months':    { icon: '⏱', label: 'A few months behind' },
      'over-a-year':   { icon: '⏱', label: 'Putting it off 1+ years' },
      'never-priority':{ icon: '⏱', label: 'Never made it a priority' },
      'just-starting': { icon: '→', label: 'Just getting started' },
    },
    growth: {
      '2-3':     { icon: '+', label: '2–3 new clients/mo goal' },
      '4-6':     { icon: '+', label: '4–6 new clients/mo goal' },
      '7-10':    { icon: '+', label: '7–10 new clients/mo goal' },
      '10-plus': { icon: '+', label: '10+ new clients/mo goal' },
    },
  }

  const chipsEl = document.getElementById('resultChips')
  chipsEl.innerHTML = ['google', 'delay', 'growth']
    .filter(k => answers[k] && CHIP_DATA[k]?.[answers[k]])
    .map(k => {
      const c = CHIP_DATA[k][answers[k]]
      return `<div class="wl-result__chip"><span class="wl-result__chip-icon">${c.icon}</span>${c.label}</div>`
    })
    .join('')

  // ── Breakdown ──────────────────────────────────────────
  const DELAY_COPY = {
    'few-months':    "You've had this on your radar for a few months.",
    'over-a-year':   "You've been putting this off for over a year — you probably already know it's long overdue.",
    'never-priority':"This has never quite made it to the top of the list, and between running routes and managing customers, that's completely understandable.",
    'just-starting': "You're just getting started, which means the window to do this right is wide open.",
  }
  const DIY_COPY = {
    'very-likely':  "You're confident enough to set things up yourself.",
    'would-try':    "You'd give it a shot, but realistically you'd probably hit a wall somewhere along the way.",
    'no-time':      "Between managing routes, handling customers, and keeping up with equipment — there's just no realistic window to sit down and build this.",
    'not-a-chance': "You don't want to touch it. You want someone to handle it and hand it to you done.",
  }
  const GOOGLE_COPY = {
    'page-one':    "You've got some Google presence, which is a real head start — but showing up on page one without a conversion-optimized site is still leaving calls on the table.",
    'not-page-one':"You're on Google somewhere, but not page one — which means every homeowner searching right now is finding your competitor instead.",
    'have-listing':"You have a listing but you've never really tracked where you rank. Chances are it's not where you'd want to be.",
    'not-showing': "Right now, when someone in your area searches for a deck builder, you're not in the results. That's calls going to someone else every single day.",
  }

  const para1 = [DELAY_COPY[answers.delay], DIY_COPY[answers.diy]].filter(Boolean).join(' ')
  const para2 = GOOGLE_COPY[answers.google] || ''

  document.getElementById('resultBreakdown').innerHTML = `
    <p>${para1}</p>
    <p>${para2}</p>
    <p class="wl-result__breakdown-hook">Here's what that's actually costing you:</p>
  `

  // ── ROI block ──────────────────────────────────────────
  document.getElementById('resultRoi').innerHTML = `
    <p class="wl-result__roi-intro">
      Every month you're not on page one, homeowners in your area are searching and calling someone else.
      Based on what you shared, your average client is worth around <strong>${roi.clientValue}</strong> per year.
    </p>
    <p class="wl-result__roi-body">
      Deck and patio building businesses with a properly built, SEO-optimized site typically add 4–8 new inbound clients within the first 90 days.
      That's <strong>${roi.low} to ${roi.high}</strong> in new annual revenue — from a single one-time investment.
    </p>
    <div class="wl-result__roi-callout">
      <p>${roi.tierCopy}</p>
    </div>
    <p class="wl-result__roi-close">Most of our clients are profitable from the very first new customer.</p>
  `

  // ── Close ──────────────────────────────────────────────
  const GROWTH_COPY = {
    '2-3':    'Even adding 2–3 new clients a month',
    '4-6':    'Getting to 4–6 new clients a month',
    '7-10':   'Landing 7–10 new clients a month',
    '10-plus':'Scaling to 10+ new clients a month',
  }
  const growthLine = GROWTH_COPY[answers.growth] || 'Getting those new clients'

  document.getElementById('resultClose').innerHTML = `
    <p>The template we sent you is solid. But a template sitting in your inbox doesn't rank on Google. It doesn't have your name, your service area, your photos, or your story.</p>
    <p><strong>${growthLine} doesn't happen from a template — it happens from a site built to convert.</strong></p>
  `

  // ── Wire video bg ──────────────────────────────────────
  const resultVideoBg = document.getElementById('resultVideoBg')
  if (resultVideoBg && !resultVideoBg.src) resultVideoBg.src = waterBgUrl
}

// ── Quiz enter animation ──────────────────────────────────
function enterQuizSection() {
  const el = stepEls.quiz
  if (!el) return
  requestAnimationFrame(() => {
    el.classList.add('wl-step--entering')
    el.addEventListener('animationend', () => el.classList.remove('wl-step--entering'), { once: true })
  })
}

// ── Event delegation ──────────────────────────────────────
document.addEventListener('click', (e) => {
  const action = e.target.closest('[data-action]')?.dataset.action

  if (action === 'start-quiz') {
    restoreAnswers()
    showStep('quiz')
    setQuizStep(1)
    enterQuizSection()
    return
  }

  if (action === 'skip-to-offer') {
    e.preventDefault()
    showStep('offer')
    return
  }

  if (action === 'go-to-offer') {
    showStep('offer')
    return
  }

  if (action === 'go-to-buy') {
    showStep('buy')
    return
  }

  if (e.target.closest('.wl-quiz__option')) {
    handleOptionSelect(e.target.closest('.wl-quiz__option'))
    return
  }

  if (e.target.closest('#quizBack')) {
    if (currentQuizStep > 1) setQuizStep(currentQuizStep - 1)
    return
  }
})

// ── Start on hero ─────────────────────────────────────────
showStep('hero')

// ── Wire up quiz video background ─────────────────────────
const quizVideoBg = document.getElementById('quizVideoBg')
if (quizVideoBg) quizVideoBg.src = waterBgUrl

// ── Dev nav (development only) ────────────────────────────
if (import.meta.env.DEV) {
  const DEV_STEPS = [
    { id: 'hero',   label: 'Hero' },
    { id: 'quiz',   label: 'Quiz' },
    { id: 'result', label: 'Result' },
    { id: 'offer',  label: 'Offer' },
    { id: 'buy',    label: 'Buy' },
  ]

  const nav = document.createElement('div')
  nav.id = 'wl-dev-nav'
  nav.innerHTML = `
    <span class="wl-dev-nav__label">DEV</span>
    ${DEV_STEPS.map(s => `<button class="wl-dev-nav__btn" data-dev-step="${s.id}">${s.label}</button>`).join('')}
  `
  nav.style.cssText = `
    position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%);
    z-index: 9999; display: flex; align-items: center; gap: 4px;
    background: rgba(10,10,10,0.88); backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.12); border-radius: 999px;
    padding: 5px 8px; font-family: monospace; box-shadow: 0 4px 20px rgba(0,0,0,0.4);
  `
  document.body.appendChild(nav)

  const style = document.createElement('style')
  style.textContent = `
    #wl-dev-nav .wl-dev-nav__label {
      font-size: 9px; font-weight: 700; letter-spacing: 0.15em;
      color: rgba(255,255,255,0.3); padding: 0 6px 0 2px;
      text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.12);
      margin-right: 4px;
    }
    #wl-dev-nav .wl-dev-nav__btn {
      background: none; border: none; cursor: pointer;
      font-family: monospace; font-size: 11px; font-weight: 600;
      color: rgba(255,255,255,0.55); padding: 4px 10px; border-radius: 999px;
      transition: background 0.15s, color 0.15s;
    }
    #wl-dev-nav .wl-dev-nav__btn:hover { background: rgba(255,255,255,0.1); color: white; }
    #wl-dev-nav .wl-dev-nav__btn.active { background: rgba(53,214,255,0.18); color: #35D6FF; }
  `
  document.head.appendChild(style)

  function updateDevNav(activeId) {
    nav.querySelectorAll('.wl-dev-nav__btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.devStep === activeId)
    })
  }
  updateDevNav('hero')

  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('.wl-dev-nav__btn')
    if (!btn) return
    const id = btn.dataset.devStep
    // Pre-fill quiz answers so result page renders correctly
    if (id === 'result' || id === 'offer' || id === 'buy') {
      Object.assign(answers, {
        diy: 'no-time', delay: 'over-a-year',
        google: 'not-showing', revenue: '10k-20k', growth: '4-6',
      })
      buildResultPage()
    }
    showStep(id)
    updateDevNav(id)
  })
}
