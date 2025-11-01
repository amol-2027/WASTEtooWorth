import { ImpactPost } from '../ImpactPost';

export default function ImpactPostExample() {
  return (
    <div className="max-w-2xl">
      <ImpactPost
        id="1"
        authorName="Hope Foundation"
        authorRole="NGO"
        isVerified={true}
        timestamp="2 hours ago"
        content="Today we successfully distributed 50 plates of nutritious meals to our community members, thanks to Green Valley Restaurant's generous donation. Every meal makes a difference! 🙏"
        donationId="D2547"
        likes={24}
        comments={5}
      />
    </div>
  );
}
