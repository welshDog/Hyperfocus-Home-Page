'use client'

import { useEffect } from 'react'
import { findEgg } from '@/lib/hyper/find'

// Finding the 404 page is itself an easter egg.
export function LostDogEgg() {
  useEffect(() => {
    findEgg('lost')
  }, [])
  return null
}
