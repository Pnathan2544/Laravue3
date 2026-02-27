import { gql } from '@apollo/client/core'

export const BOOKS_FEATURED_QUERY = gql`
  query BooksFeatured($featured: Boolean!) {
    booksByFeatured(featured: $featured) {
      id
      title
      author
      image
    }
  }
`