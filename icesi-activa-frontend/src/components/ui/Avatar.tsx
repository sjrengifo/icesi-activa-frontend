export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg'

interface AvatarProps {
  name?: string
  size?: AvatarSize
  imageUrl?: string | null
}

export function Avatar({ name = '', size = 'md', imageUrl }: AvatarProps) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

  return (
    <div className={`avatar avatar-${size}`}>
      {imageUrl ? (
        <img src={imageUrl} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        initials || '?'
      )}
    </div>
  )
}
