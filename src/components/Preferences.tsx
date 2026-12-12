import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import type { Settings } from '../practice'
export function Preferences({
  value,
  change,
  close,
}: {
  value: Settings
  change: (s: Settings) => void
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  function range(
    key: 'font' | 'repetitions' | 'opacity' | 'tab',
    title: string,
    min: number,
    max: number,
    unit = '',
  ) {
    return (
      <label>
        {title}
        <input
          type="range"
          min={min}
          max={max}
          value={value[key]}
          onChange={(e) => change({ ...value, [key]: +e.target.value })}
        />
        <output>
          {value[key]}
          {unit}
        </output>
      </label>
    )
  }
  function check(
    key: 'light' | 'highlight' | 'syntax' | 'auto',
    title: string,
  ) {
    return (
      <label>
        {title}
        <input
          type="checkbox"
          checked={value[key]}
          onChange={() => change({ ...value, [key]: !value[key] })}
        />
      </label>
    )
  }
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div>
        <h2>
          Settings
          <button aria-label="Close settings" onClick={close}>
            <X />
          </button>
        </h2>
        {range('font', 'Editor font size', 12, 32, 'px')}
        {range('repetitions', 'Repetitions', 1, 20)}
        {range('opacity', 'Ghost text opacity', 15, 85, '%')}
        {range('tab', 'Tab size', 1, 8)}
        {check('syntax', 'Syntax highlighting')}
        {check('highlight', 'Highlight mistakes')}
        {check('auto', 'Automatically advance copies')}
        {check('light', 'Light theme')}
      </div>
    </dialog>
  )
}
