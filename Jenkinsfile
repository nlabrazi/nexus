@Library('nabster-ci') _

pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(
            artifactDaysToKeepStr: '7',
            artifactNumToKeepStr: '10'
        ))
    }

    stages {
        stage('Notify start') {
            steps {
                notifyTelegram('started')
                sh 'rm -rf .security-reports'
            }
        }

        stage('Node CI') {
            agent {
                docker {
                    image 'node:26'
                    reuseNode true
                }
            }

            stages {
                stage('Install') {
                    steps {
                        npmCi()
                        npmCi(workingDir: 'web', useGithubPackages: false)
                    }
                }

                stage('Typecheck') {
                    steps {
                        sh 'npm run typecheck'
                    }
                }

                stage('Check') {
                    steps {
                        sh 'npm run check'
                    }
                }

                stage('Unit tests') {
                    steps {
                        sh 'npm test'
                    }
                }

                stage('Build') {
                    steps {
                        sh 'npm run build'
                    }
                }

                stage('Web unit tests') {
                    steps {
                        dir('web') {
                            sh 'npm run test:unit'
                        }
                    }
                }

                stage('Web generate') {
                    steps {
                        dir('web') {
                            sh 'npm run generate'
                        }
                    }
                }
            }
        }

        stage('Security scan') {
            steps {
                securityScan()
            }
        }
    }

    post {
        success {
            notifyTelegram('success')
        }

        failure {
            notifyTelegram('failed')
        }
    }
}
