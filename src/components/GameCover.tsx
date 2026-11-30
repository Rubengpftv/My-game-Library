interface GameCoverProps {
  imageUrl?: string | null;
  title: string;
  className: string;
}

function GameCover({ imageUrl, title, className }: GameCoverProps) {
  if (!imageUrl) {
    return <>PORTADA NO DISPONIBLE</>;
  }

  return (
    <img
      src={imageUrl}
      alt={`Portada de ${title}`}
      className={className}
      onError={(event) => {
        event.currentTarget.style.display = "none";
        event.currentTarget.parentElement?.classList.add(
          "game-cover-unavailable",
        );
      }}
    />
  );
}

export default GameCover;
