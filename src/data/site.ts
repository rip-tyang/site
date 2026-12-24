import type { ImageMetadata } from 'astro';

import secdatavizImg from '../assets/images/secdataviz@2.png';
import tenAnd30Img from '../assets/images/10and30@2.png';
import hashImg from '../assets/images/hash@2.png';
import daiImg from '../assets/images/dai@2.png';
import letsplayhoopsImg from '../assets/images/letsplayhoops@2.png';
import iCodeImg from '../assets/images/iCode@2.png';
import amazonMovieReviewVisImg from '../assets/images/amazon-movie-review-vis@2.png';
import oneDivPhilographicsImg from '../assets/images/one_div_philographics@2.png';
import wyhmwyacImg from '../assets/images/wyhmwyac@2.png';
import goalgoImg from '../assets/images/goalgo@2.png';
import ohMyDearJsImg from '../assets/images/oh_my_dear_js@2.png';
import contestifyImg from '../assets/images/contestify@2.png';
import paceGameImg from '../assets/images/pace_game@2.png';
import keyVisImg from '../assets/images/key_vis@2.png';
import minesweeperImg from '../assets/images/minesweeper@2.png';
import migrantVisImg from '../assets/images/migrant_vis@2.png';
import airVisImg from '../assets/images/air_vis@2.png';

export type SocialIconId =
  | 'github'
  | 'stackoverflow'
  | 'linkedin'
  | 'facebook'
  | 'pinterest'
  | 'instagram'
  | 'email';

export interface SocialLink {
  id: SocialIconId;
  label: string;
  link: string;
  linkClass: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  img: ImageMetadata;
  link: string;
  year: string;
}

export const siteData = {
  title: 'Thomas Yang',
  subtitle: 'Things are clickable.',
  description: [''],
  copyright: 'Made with ♥ by ©Thomas Yang',
  social: [
    {
      id: 'github',
      label: 'GitHub',
      link: 'https://github.com/rip-tyang',
      linkClass: 'github',
    },
    {
      id: 'stackoverflow',
      label: 'Stack Overflow',
      link: 'http://stackoverflow.com/users/2885344/quarter2twelve',
      linkClass: 'stackoverflow',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      link: 'https://www.linkedin.com/in/thomas-yang-81992a79',
      linkClass: 'linkedin',
    },
    {
      id: 'facebook',
      label: 'Facebook',
      link: 'https://www.facebook.com/profile.php?id=100009268239442',
      linkClass: 'facebook',
    },
    {
      id: 'pinterest',
      label: 'Pinterest',
      link: 'https://www.pinterest.com/Thomas_Yang/',
      linkClass: 'pinterest',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      link: 'https://www.instagram.com/quarter2twelve/',
      linkClass: 'instagram',
    },
    {
      id: 'email',
      label: 'Email',
      link: 'mailto:jscnm1993@gmail.com',
      linkClass: 'email',
    },
  ] satisfies SocialLink[],
  projects: [
    {
      id: 'SecDataViz',
      title: 'SEC Data Viz',
      description:
        'Transform public SEC EDGAR filings into interactive financial charts, inflection signals, and auditable tables.',
      img: secdatavizImg,
      link: 'https://secdataviz.com',
      year: '2026',
    },
    {
      id: 'TenAnd30',
      title: '10 & 30',
      description:
        'A 30×30 visual life archive distilling up to ten monthly notes into artwork across 900 months.',
      img: tenAnd30Img,
      link: 'https://10and30.xyz',
      year: '2026',
    },
    {
      id: 'HASH',
      title: 'Hash Collision Probabilities',
      description: 'Know the probability of collision when hasing your value!',
      img: hashImg,
      link: 'https://www.hashcollisionprobabilities.com',
      year: '2026',
    },
    {
      id: 'DAI',
      title: 'Daily AI Literature',
      description: 'One AI generated literature a day!',
      img: daiImg,
      link: 'https://www.daily-ai-literature.xyz',
      year: '2025',
    },
    {
      id: 'lph',
      title: "Let's Play Hoops",
      description:
        'Web app to organize local basketball events and host basketball medias.',
      img: letsplayhoopsImg,
      link: 'https://www.letsplayhoops.com',
      year: '2022',
    },
    {
      id: 'iCode',
      title: 'iCode',
      description:
        'Minimalist, punctuation mark only poster generator using your own source code. Can you tell what language it is only by punctation marks?',
      img: iCodeImg,
      link: '/projects/iCode',
      year: '2016',
    },
    {
      id: 'AmazonMovieReviewVis',
      title: 'Movie Review Vis',
      description:
        'Amazon movie reviews in calendar view, including sentiment analysis.',
      img: amazonMovieReviewVisImg,
      link: '/projects/amazon-movie-review-vis',
      year: '2016',
    },
    {
      id: 'OneDivPhilographics',
      title: 'One Div Philographics',
      description:
        'A replica of the Philographics to show my respect and admiration, using only ONE div for each graph.',
      img: oneDivPhilographicsImg,
      link: '/projects/one-div-philographics',
      year: '2016',
    },
    {
      id: 'Whatyouvemissedwhenyouarecoding',
      title: 'WYHMWYAC',
      description:
        "See what's going on in the world while you are coding and making commits to GitHub. We tried to make some crazy coders reflect more on how much beauty they have missed through mindblowing visuals (beautiful photos, floating descriptions, etc).",
      img: wyhmwyacImg,
      link: '/404.html',
      year: '2016',
    },
    {
      id: 'HCIProjectPage',
      title: 'HCI Project Page',
      description:
        'A landing page for my HCI class project -- a interactive tool to illuminate basic CS concepts for zero-experienced CS self-learners.',
      img: goalgoImg,
      link: '/projects/hci-tmp',
      year: '2016',
    },
    {
      id: 'OhMyDearJS',
      title: 'Oh My Dear JS',
      description: 'A visualization for bizarre behaviors in Javascript.',
      img: ohMyDearJsImg,
      link: '/projects/oh-my-dear-js',
      year: '2016',
    },
    {
      id: 'Contestify',
      title: 'Contestify',
      description: 'An online tournament hosting website.',
      img: contestifyImg,
      link: '/404.html',
      year: '2016',
    },
    {
      id: 'paceGame',
      title: 'PaceGame',
      description:
        'A online platform for exploring and hosting offline boardgame.',
      img: paceGameImg,
      link: '/404.html',
      year: '2016',
    },
    {
      id: 'keyboardVis',
      title: 'Keyboard Vis',
      description:
        'A visualization for analyzing key stroke intensity of any text file.',
      img: keyVisImg,
      link: '/404.html',
      year: '2016',
    },
    {
      id: 'minesweeper',
      title: 'Minesweeper',
      description: 'Classic minesweeper game.',
      img: minesweeperImg,
      link: '/404.html',
      year: '2014',
    },
    {
      id: 'MigrantVis',
      title: 'Migrant Vis',
      description:
        'A visualization tool to present an illegal immigrant event made up for IEEE Visual Analytics Science and Technology (VAST) Challenge 2008.',
      img: migrantVisImg,
      link: '/404.html',
      year: '2013',
    },
    {
      id: 'AirlineVis',
      title: 'Airline Vis',
      description:
        'A visualization tool shows the quantity of airline routes between different places.',
      img: airVisImg,
      link: '/404.html',
      year: '2013',
    },
  ] satisfies Project[],
};
