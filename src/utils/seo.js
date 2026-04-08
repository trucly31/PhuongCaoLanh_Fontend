export function setMeta({ title, description, canonicalPath }) {
  if (title) document.title = title

  if (description) {
    let tag = document.querySelector('meta[name="description"]')
    if (!tag) {
      tag = document.createElement('meta')
      tag.setAttribute('name', 'description')
      document.head.appendChild(tag)
    }
    tag.setAttribute('content', description)
  }

  if (canonicalPath) {
    let link = document.querySelector('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.setAttribute('rel', 'canonical')
      document.head.appendChild(link)
    }
    const origin = window.location.origin
    link.setAttribute('href', origin + canonicalPath)
  }
}