<?php
use App\Modules\IdentityAccess\Application\Contracts\MembershipActor;
use App\Modules\IdentityAccess\Application\Data\UserData;
use App\Modules\IdentityAccess\Application\Data\UserDetails;
use App\Modules\IdentityAccess\Application\UseCases\CreateUser;
use App\Modules\IdentityAccess\Application\UseCases\RegisterOrganizationWithOwner;
require '/var/www/html/vendor/autoload.php';
$app=require '/var/www/html/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if(config('app.env')!=='staging'||config('app.url')!=='https://api-bacurim.web-stage.test:9443'||config('database.connections.pgsql.database')!=='bacurim_web_stage'||!getenv('WEB_STAGE_PASSWORD'))throw new RuntimeException('Isolated web staging required.');
$user=app(CreateUser::class)->execute(new UserDetails('Synthetic Web Owner','owner@web-stage.test'),getenv('WEB_STAGE_PASSWORD'));
app()->instance(MembershipActor::class,new class($user) implements MembershipActor{
 public function __construct(private UserData $user){}
 public function identity():UserData{return $this->user;}
});
$app->forgetInstance(RegisterOrganizationWithOwner::class);
$membership=app(RegisterOrganizationWithOwner::class)->execute('Synthetic Web Stage');
echo json_encode(['organization'=>$membership->organizationPublicId],JSON_THROW_ON_ERROR);
