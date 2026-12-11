// src/board/IsoBoard.jsx
// Puente entre React y el renderizador de Pixi: crea el lienzo una vez y le pasa cada estado nuevo.
import { useEffect, useEffectEvent, useRef } from 'react';
import { IsoRenderer } from '../render/PixiCanvas';

export const IsoBoard = ({
  G, reachable, targets, selectedPosition, previewPosition = null, focusPosition = null, speed = 1, instant = false, onCellClick, onCellHover, onCancel,
}) => {
  const hostRef = useRef(null);
  const rendererRef = useRef(null);

  const handleClick = useEffectEvent((index, detail) => onCellClick(index, detail));
  const handleHover = useEffectEvent((index) => onCellHover(index));
  const handleCancel = useEffectEvent(() => onCancel());

  useEffect(() => {
    const renderer = new IsoRenderer({
      onCellClick: (index, detail) => handleClick(index, detail),
      onCellHover: (index) => handleHover(index),
      onCancel: () => handleCancel(),
    });
    rendererRef.current = renderer;
    renderer.init(hostRef.current);
    return () => {
      renderer.destroy();
      rendererRef.current = null;
    };
  }, []);

  useEffect(() => {
    rendererRef.current?.render({ G, reachable, targets, selectedPosition, previewPosition, focusPosition, speed, instant });
  }, [G, reachable, targets, selectedPosition, previewPosition, focusPosition, speed, instant]);

  return <div ref={hostRef} className="iso-board" />;
};
