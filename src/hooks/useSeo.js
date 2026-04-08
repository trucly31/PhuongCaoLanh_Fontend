import { useEffect } from 'react'
import { setMeta } from '../utils/seo.js'

export default function useSeo({ title, description, canonicalPath }) {
  useEffect(() => {
    setMeta({ title, description, canonicalPath })
  }, [title, description, canonicalPath])
}