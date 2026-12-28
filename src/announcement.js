// A fresh bell for each bulletin, including a second one while the first
// is still on the desk. Only the message is read by the status region.
export function announcementBell(still) {
  const bell = document.createElement('span')
  bell.className = still ? 'notice-bell still' : 'notice-bell'
  bell.setAttribute('aria-hidden', 'true')
  bell.innerHTML = `<svg viewBox="0 0 36 44" fill="none" stroke-linejoin="round">
    <path d="M18 1 34 13V31L18 43 2 31V13Z" fill="#101819" stroke="#9b7849"/>
    <path d="M18 4 31 14V30L18 40 5 30V14Z" fill="#224548" stroke="#567c72"/>
    <path d="M7 16 18 7 29 16 18 13Z" fill="#366263"/>
    <path d="M6 28 18 37 30 28V31L18 40 6 31Z" fill="#153436"/>
    <path d="m15 7 3-3 3 3-3 3Z" fill="#f4cc88"/>
    <g class="bell-swing">
      <path d="M16 14v-2q2-3 4 0v2" stroke="#ffd893" stroke-width="1.7"/>
      <path d="M9 26c5-3 0-13 9-13s4 10 9 13Z" fill="#cf8c47" stroke="#ecbf7f" stroke-width="1.4"/>
      <path d="M18 14q-4 1-4 9h3l2-9Z" fill="#fff0b8"/>
      <path d="M20 14q4 2 5 11l-5-1Z" fill="#8a4828"/>
      <ellipse cx="18" cy="27" rx="9" ry="2.5" fill="#4c241b" stroke="#ffda89" stroke-width="1.5"/>
      <g class="bell-tongue">
        <path d="M18 26v4" stroke="#db9d51" stroke-width="2"/>
        <circle cx="18" cy="30" r="2" fill="#ffd895"/>
      </g>
    </g>
    <path d="m6 22 1-4 2-2m21 6-1-4-2-2" stroke="#bcebd5" stroke-width="1.35" stroke-linecap="round"/>
  </svg>`
  return bell
}
