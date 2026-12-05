'use client'

import dynamic from 'next/dynamic'
import { useHyper } from '@/lib/hyper/store'

// Loads the heavy HYPER layer only when the switch is on.
const HyperLayer = dynamic(() => import('@/components/hyper/HyperLayer'), { ssr: false })

export function HyperMount() {
  const { hyper } = useHyper()
  return hyper ? <HyperLayer /> : null
}
