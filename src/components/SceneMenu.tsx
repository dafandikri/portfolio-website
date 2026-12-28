import { useRef } from 'react'
import { sections } from '../sceneNavigation'
import './SceneMenu.css'

export default function SceneMenu() {
  const menu = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        type="button"
        className="scene-menu"
        aria-haspopup="dialog"
        aria-label="Scenes"
        aria-controls="scene-index"
        onClick={() => menu.current?.showModal()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 8h20v12H2zM2 8l-.6-3.1L21 1l.6 3.1zM2 12h20M6 8l3 4m4-4 3 4M7 4l-2 3.4M14 2.5l-2 3.7" />
        </svg>
        <span>Scenes</span>
      </button>
      <dialog
        ref={menu}
        id="scene-index"
        className="scene-index"
        aria-labelledby="scene-index-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) menu.current?.close()
        }}
      >
        <div className="scene-index__sheet">
          <header>
            <h2 id="scene-index-title">Scene selection</h2>
            <button type="button" aria-label="Close scenes" onClick={() => menu.current?.close()}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5" /></svg>
            </button>
          </header>
          <nav aria-label="Jump to a scene">
            {sections.map(({ id, label }, i) => (
              <a key={id} href={'#' + id} onClick={() => menu.current?.close()}>
                <small aria-hidden="true">0{i + 1}</small>
                {label}
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h19m-7-7 7 7-7 7" /></svg>
              </a>
            ))}
          </nav>
        </div>
      </dialog>
    </>
  )
}
