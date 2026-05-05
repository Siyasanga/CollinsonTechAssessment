import { ApolloClient, InMemoryCache, ApolloProvider } from '@apollo/client';
import type { ReactNode } from 'react';

const client = new ApolloClient({
  uri: '/graphql',
  cache: new InMemoryCache(),
});

type Props = {
  children: ReactNode;
};

export function ApolloWrapper({ children }: Props) {
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
