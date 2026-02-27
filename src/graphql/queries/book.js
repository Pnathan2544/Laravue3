import { gql } from '@apollo/client/core'

export const BOOK_QUERY = gql`
  query Book($id: ID!) {
    book(id: $id) {
      id
      title
      author
      image
      description
      link
      featured
      category {
        id
        name
      }
    }
  }
`