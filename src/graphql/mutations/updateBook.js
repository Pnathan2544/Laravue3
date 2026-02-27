import { gql } from '@apollo/client/core'

export const UPDATE_BOOK_MUTATION = gql`
  mutation UpdateBook(
    $id: ID!
    $title: String!
    $author: String!
    $image: String
    $link: String
    $description: String
    $featured: Boolean
    $category: Int!
  ) {
    updateBook(
      id: $id
      title: $title
      author: $author
      image: $image
      link: $link
      description: $description
      featured: $featured
      category_id: $category
    ) {
      id
      title
    }
  }
`