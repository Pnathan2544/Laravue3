import { ApolloClient, InMemoryCache, HttpLink, from } from '@apollo/client/core'
import { setContext } from '@apollo/client/link/context'
import { onError } from '@apollo/client/link/error'

export const AUTH_TOKEN_KEY = 'apollo-token'

export const GRAPHQL_HTTP_ENDPOINT =
  import.meta.env.VITE_GRAPHQL_HTTP ||
  'http://laravueql.test/graphql' // change if your Laravel API runs elsewhere

function getAuthToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

const httpLink = new HttpLink({
  uri: GRAPHQL_HTTP_ENDPOINT,
  credentials: 'include',
})

const authLink = setContext((_, { headers }) => {
  const token = getAuthToken()

  return {
    headers: {
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  }
})

const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors) {
    for (const err of graphQLErrors) {
      console.error('[GraphQL error]', err.message, err)
    }
  }
  if (networkError) {
    console.error('[Network error]', networkError)
  }
})

const apolloClient = new ApolloClient({
  link: from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'no-cache',
    },
    query: {
      fetchPolicy: 'no-cache',
    },
  },
  connectToDevTools: true,
})

export default apolloClient

// Compatibility helpers (inspired by old Vue 2 project)
export async function onLogin(token) {
  if (typeof window !== 'undefined' && token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token)
  }
  try {
    await apolloClient.resetStore()
  } catch (e) {
    console.warn('Error on cache reset (login):', e?.message || e)
  }
}

export async function onLogout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(AUTH_TOKEN_KEY)
  }
  try {
    await apolloClient.resetStore()
  } catch (e) {
    console.warn('Error on cache reset (logout):', e?.message || e)
  }
}