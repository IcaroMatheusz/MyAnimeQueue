function AnimeCard({ anime }) {
  return (
    <div className="bg-gray-800 p-3 rounded-xl shadow">
      <img
        src={anime.images.jpg.image_url}
        alt={anime.title}
        className="rounded-lg"
      />

      <h2 className="text-sm font-bold mt-2">
        {anime.title}
      </h2>

      <p className="text-xs text-gray-400">
        ⭐ {anime.score ?? "N/A"}
      </p>
    </div>
  )
}

export default AnimeCard