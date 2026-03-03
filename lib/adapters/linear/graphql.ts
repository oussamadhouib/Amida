/**
 * Linear GraphQL queries and types.
 * Schema reference: https://linear.app/developers/graphql
 */

const LINEAR_GRAPHQL_ENDPOINT = "https://api.linear.app/graphql";

/**
 * Issues query — fetches issues with full metadata.
 * Supports filter (e.g. team), pagination (first/after), orderBy.
 * @see https://linear.app/developers/graphql
 * @see https://linear.app/developers/filtering
 * @see https://linear.app/developers/pagination
 */
export const ISSUES_QUERY = `
  query Issues($first: Int, $after: String, $filter: IssueFilter, $orderBy: PaginationOrderBy) {
    issues(first: $first, after: $after, filter: $filter, orderBy: $orderBy) {
      nodes {
        id
        identifier
        title
        description
        priority
        priorityLabel
        url
        createdAt
        updatedAt
        state {
          name
          type
        }
        assignee {
          name
          email
        }
        team {
          name
          key
        }
        labels {
          nodes {
            name
            color
          }
        }
        attachments {
          nodes {
            id
            title
            url
            subtitle
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

/**
 * Single issue query — fetches one issue by id (identifier e.g. ENG-123 or UUID).
 * @see https://linear.app/developers/graphql
 */
export const ISSUE_QUERY = `
  query Issue($id: String!) {
    issue(id: $id) {
      id
      identifier
      title
      description
      priority
      priorityLabel
      url
      createdAt
      updatedAt
      state {
        name
        type
      }
      assignee {
        name
        email
      }
      team {
        name
        key
      }
      labels {
        nodes {
          name
          color
        }
      }
      attachments {
        nodes {
          id
          title
          url
          subtitle
        }
      }
    }
  }
`;

/**
 * Viewer query — validates API key and returns current user.
 * Used for authenticate().
 */
export const VIEWER_QUERY = `
  query Viewer {
    viewer {
      id
      name
      email
    }
  }
`;

export const LINEAR_GRAPHQL_URL = LINEAR_GRAPHQL_ENDPOINT;
