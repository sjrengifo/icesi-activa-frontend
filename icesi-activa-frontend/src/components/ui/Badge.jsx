import PropTypes from 'prop-types'

/**
 * Badge component.
 * @param {'green'|'red'|'blue'|'purple'|'yellow'|'orange'|'gray'} color
 */
export function Badge({ color = 'gray', children }) {
  return <span className={`badge badge-${color}`}>{children}</span>
}

Badge.propTypes = {
  color: PropTypes.string,
  children: PropTypes.node.isRequired,
}
