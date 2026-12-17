/** Facebook Messenger chat with the WelshDog shop page. */
export const MESSENGER_URL = 'https://m.me/685561234643930'

/** Messenger link with the order message already typed in. */
export function messengerOrderUrl(name: string, slug: string): string {
  const text = `Hi! I'd like to order: ${name} https://welshdog.shop/shop/${slug}`
  return `${MESSENGER_URL}?text=${encodeURIComponent(text)}`
}
