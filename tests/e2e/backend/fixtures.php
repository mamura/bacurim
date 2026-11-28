<?php
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Cache;
try {
require '/app/vendor/autoload.php';
$app = require '/app/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

if (getenv('BACURIM_E2E') !== 'true' || !$app->environment('testing') || config('database.connections.pgsql.host') !== 'database' || DB::connection()->getDatabaseName() !== 'bacurim_test' || config('database.redis.default.host') !== 'cache') {
    throw new RuntimeException('Isolated E2E environment required.');
}
$action = $argv[1] ?? 'reset';
if ($action === 'expire') {
    DB::table('sessions')->update(['last_activity' => time() - 86400]);
    exit(0);
}
if ($action === 'revoke') {
    $id = DB::table('users')->where('email', 'consultant@e2e.test')->value('id');
    $changedAt = now();
    DB::table('organization_memberships')->where('user_id', $id)->where('organization_id', 1)->update(['status' => 'revoked', 'revoked_at' => $changedAt, 'updated_at' => $changedAt, 'version' => DB::raw('version + 1')]);
    exit(0);
}
if ($action === 'split') {
    DB::transaction(function () {
        $event = DB::table('economic_events')->where('description', 'Evento income')->first();
        if (!$event) throw new RuntimeException('Expected isolated economic fixture.');
        $row = (array) DB::table('financial_commitments')->where('event_public_id', $event->public_id)->first();
        DB::table('financial_commitments')->where('id', $row['id'])->update(['expected_amount' => '60.00', 'due_date' => '2000-01-01']);
        unset($row['id']);
        $row['public_id'] = '40000000-0000-4000-8000-000000000001';
        $row['expected_amount'] = '63.45';
        $row['due_date'] = '2099-01-01';
        DB::table('financial_commitments')->insert($row);
    });
    exit(0);
}
if ($action === 'lock') {
    DB::table('economic_events')->where('description', 'Evento income')->update(['locked_at' => now()]);
    exit(0);
}
if ($action !== 'reset') throw new RuntimeException('Unsupported fixture operation.');
DB::statement('TRUNCATE organization_memberships, organizations, users, sessions RESTART IDENTITY CASCADE');
Cache::store('auth_limits')->flush();
$now = now();
foreach (['Alfa', 'Beta'] as $index => $name) {
    DB::table('organizations')->insert(['public_id' => sprintf('10000000-0000-4000-8000-%012d', $index + 1), 'name' => 'Empresa '.$name, 'legal_name' => null, 'document' => null, 'status' => 'active', 'version' => 1, 'created_at' => $now, 'updated_at' => $now]);
}
$password = Hash::make('E2e-only-password!42');
$accounts = [
    'owner' => ['standard', 'owner'], 'admin' => ['standard', 'admin'],
    'member' => ['standard', 'member'], 'viewer' => ['standard', 'viewer'],
    'empty' => ['standard', null], 'consultant' => ['consultant', 'viewer'],
    'consultant-empty' => ['consultant', null], 'consultant-one' => ['consultant', 'admin'],
    'inactive' => ['standard', null],
];
$membership = 0;
foreach ($accounts as $name => [$profile, $role]) {
    $id = DB::table('users')->insertGetId(['public_id' => sprintf('20000000-0000-4000-8000-%012d', count(DB::table('users')->get()) + 1), 'name' => 'Pessoa '.ucfirst($name), 'email' => $name.'@e2e.test', 'password' => $password, 'profile' => $profile, 'status' => $name === 'inactive' ? 'inactive' : 'active', 'version' => 1, 'email_verified_at' => $now, 'created_at' => $now, 'updated_at' => $now]);
    if ($role !== null) {
        foreach ($name === 'consultant' ? [1, 2] : [1] as $organizationId) {
            DB::table('organization_memberships')->insert(['public_id' => sprintf('30000000-0000-4000-8000-%012d', ++$membership), 'organization_id' => $organizationId, 'user_id' => $id, 'role' => $name === 'consultant' && $organizationId === 2 ? 'admin' : $role, 'status' => 'active', 'version' => 1, 'revoked_at' => null, 'created_at' => $now, 'updated_at' => $now]);
        }
    }
}
echo "Isolated fixtures ready.\n";

} catch (Throwable $error) {
    fwrite(STDERR, 'E2E fixture operation failed: '.$error->getMessage().PHP_EOL);
    exit(1);
}
