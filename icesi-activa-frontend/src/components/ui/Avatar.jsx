import PropTypes from 'prop-types'

/**
 * Avatar component.
 * @param {string} name - Full name (used for initials)
 * @param {'sm'|'md'|'lg'} size
 * @param {string} imageUrl - Optional profile picture URL
 */
export function Avatar({ name = '', size = 'md', imageUrl }) {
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

Avatar.propTypes = {
  name: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  imageUrl: PropTypes.string,
}
