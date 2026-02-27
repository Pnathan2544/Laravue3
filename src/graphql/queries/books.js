import { gql } from '@apollo/client/core'

export const BOOKS_QUERY = gql`
  query Books {
    books {
      id
      title
      author
      image
    }
  }
`