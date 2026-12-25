import {useEffect, useRef} from 'react';
import {AppShot} from '@/src/components/AppShot';
import {Icon} from '@/src/components/Icon';
import type {FeatureGroup} from '@/src/data/resonance';

interface LightboxProps {
  group: FeatureGroup | null;
  onClose: () => void;
}

/** The whole window of a feature, as large as the screen allows. */
export function Lightbox({group, onClose}: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (group && dialog && !dialog.open) dialog.showModal();
  }, [group]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={group ? `${group.title}, full window` : undefined}
      className="lightbox"
      onClose={onClose}
      onClick={(event) => {
        // a click beside the window lands on the dialog itself
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {group && (
        <>
          <AppShot shot={group.shot} alt={group.shotAlt} sizes="96vw" eager />
          <button
            type="button"
            aria-label="Close"
            className="btn lightbox__close"
            onClick={() => dialogRef.current?.close()}
          >
            <Icon name="close" size={20} />
          </button>
        </>
      )}
    </dialog>
  );
}
