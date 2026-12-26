const SLOTS = ['outerwear', 'top', 'bottom', 'footwear', 'accessory']

export default function OutfitLook({ items, onRemove }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {SLOTS.map((slot) => {
        const item = items.find((i) => i.category === slot)
        const size = slot === 'bottom' ? 'col-span-2 mx-auto w-1/2' : ''
        return (
          <figure key={slot} className={`${size} border border-zinc-300 rounded-md bg-white text-center text-sm`}>
            {item ? (
              <>
                <img src={item.image_url} alt={item.title} className="aspect-square w-full object-contain" />
                <figcaption className="p-1">
                  {item.title}
                  {onRemove && <button className="ml-2 underline" onClick={() => onRemove(item)}>Remove</button>}
                </figcaption>
              </>
            ) : (
              <p className="grid aspect-square place-items-center opacity-50">No {slot} yet</p>
            )}
          </figure>
        )
      })}
    </div>
  )
}
