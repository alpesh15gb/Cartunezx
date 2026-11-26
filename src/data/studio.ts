export const studio = {
  phone: '+919949695030',
  phoneDisplay: '+91 99496 95030',
  whatsapp: '919949695030',
  email: 'adnan@cartunez.in',
  address: ['Shop No. 12 & 13, Veer Hanuman Temple', 'S.P. Road, Secunderabad', 'Hyderabad, Telangana 500003'],
  hours: ['Mon–Sat · 11:00 AM–10:00 PM', 'Sunday · 11:30 AM–6:00 PM'],
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=CARTUNEZ%20Shop%2012%2013%20Veer%20Hanuman%20Temple%20SP%20Road%20Secunderabad%20500003',
}

export function whatsappHref(message: string) {
  return `https://wa.me/${studio.whatsapp}?text=${encodeURIComponent(message)}`
}
