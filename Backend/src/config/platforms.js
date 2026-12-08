// OAuth settings for each social platform.
// Facebook and Instagram share one Meta login: Instagram Business accounts
// are reached through the Facebook Page they are linked to.
const GRAPH = 'https://graph.facebook.com/v23.0'

const platforms = {
  linkedin: {
    authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    clientId: process.env.LINKEDIN_CLIENT_ID,
    redirectUri: process.env.LINKEDIN_REDIRECT_URI,
    scope: 'openid profile email w_member_social',
  },
  facebook: {
    authUrl: 'https://www.facebook.com/v23.0/dialog/oauth',
    clientId: process.env.FACEBOOK_APP_ID,
    redirectUri: process.env.FACEBOOK_REDIRECT_URI,
    configId: process.env.FACEBOOK_CONFIG_ID,
    scope: 'pages_show_list,pages_read_engagement,pages_manage_posts,instagram_basic,instagram_content_publish,business_management',
    graph: GRAPH,
  },
  twitter: {
    authUrl: 'https://twitter.com/i/oauth2/authorize',
    tokenUrl: 'https://api.twitter.com/2/oauth2/token',
    clientId: process.env.TWITTER_CLIENT_ID,
    clientSecret: process.env.TWITTER_CLIENT_SECRET,
    redirectUri: process.env.TWITTER_REDIRECT_URI,
    scope: 'tweet.read tweet.write users.read offline.access',
  },
}
export default platforms
