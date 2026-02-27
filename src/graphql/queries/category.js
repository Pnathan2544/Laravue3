import { gql } from '@apollo/client/core'

export const CATEGORY_QUERY = gql`
  query Category($id: ID!) {
    category(id: $id) {
      id
      name
      books {
        id
        title
        author
        image
      }
    }
  }
`